import { Buffer } from 'node:buffer'
import { CATALOG } from './catalog.mjs'
import { buildReport, ReportValidationError, validateReportPayload } from './costEngine.mjs'

const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const MAX_BODY_BYTES = 16 * 1024
const MAX_REPORT_BODY_BYTES = 128 * 1024
const MAX_TEXT_LENGTH = 1500
const DEFAULT_TIMEOUT_MS = 20_000

function readEnvValue(name) {
  const value = process.env[name]
  return value !== undefined && value.trim() !== '' ? value.trim() : undefined
}

function readEnvNumber(name, fallback) {
  const raw = readEnvValue(name)
  if (raw === undefined) return fallback
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function buildPrompt(intakeText) {
  const catalog = CATALOG.providers
    .map((provider) => {
      const models = provider.models
        .filter((model) => model.id !== 'other')
        .map((model) => model.id)
        .join(', ')
      return `- ${provider.id}: ${models}`
    })
    .join('\n')

  const providerIds = CATALOG.providers.map((provider) => provider.id).join('|')
  const taskTypeIds = CATALOG.taskTypes.map((task) => task.id)
  const qualityRequirementIds = CATALOG.qualityRequirements.map((item) => item.id)

  return `Extract structured LLM workload lines from this plain-English description.

Provider and model catalog (use exact provider IDs and model IDs):
${catalog}

Task type IDs: ${CATALOG.taskTypes.map((task) => `${task.id}: ${task.label}`).join(', ')}
Quality requirement IDs: ${CATALOG.qualityRequirements
    .map((item) => `${item.id}: ${item.label}`)
    .join(', ')}

Rules:
- Return one line per distinct workload mentioned. Split multiple models/tasks into separate lines.
- Use the closest listed model ID for the provider. If the description names a model not listed, use model "other" and put the exact name in "customModel".
- Estimate realistic monthly requests, average input tokens per request, and average output tokens per request when not stated. Prefer round numbers.
- "repeatedPrefixShare" is 0-100: share of input tokens reused every request (system prompt, shared docs, fixed examples).
- "batchEligibleShare" is 0-100: share of requests that can wait up to 24 hours (nightly, backfill, batch jobs).
- Use "cheapest_that_works" for simple classification/extraction/tagging, "good_enough" for general chat, summarisation, RAG, and code generation, and "must_stay_frontier" for agentic multi-step workflows or when the user says quality or frontier capability is required.
- Do not include pricing or savings estimates.
- Reply with JSON only, exactly this shape:
{"lines":[{"name":"string","provider":"${providerIds}","model":"string","customModel":"string","requestsPerMonth":0,"avgInputTokens":0,"avgOutputTokens":0,"taskType":"${taskTypeIds.join(
    '|',
  )}","qualityRequirement":"${qualityRequirementIds.join(
    '|',
  )}","repeatedPrefixShare":0,"batchEligibleShare":0}]}

User's workload description:
"""
${intakeText}
"""`
}

function stripCodeFences(text) {
  const trimmed = text.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fenced ? fenced[1] : trimmed
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Length', Buffer.byteLength(body))
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value)
  res.end(body)
}

function sendError(res, status, code, message, extra = {}, extraHeaders = {}) {
  sendJson(res, status, { error: { code, message }, ...extra }, extraHeaders)
}

function readBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0

    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }))
      }
    })
    req.on('error', reject)
  })
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress ?? 'unknown'
}

function getDeviceId(req) {
  const raw = req.headers['x-device-id']
  if (typeof raw !== 'string') return ''
  const value = raw.trim()
  return /^[a-zA-Z0-9._:-]{1,120}$/.test(value) ? value : ''
}

/**
 * Rate limiter that tracks requests from a device within a time limit to avoid too many requests in a short period. 
 */

function createSlidingWindow() {
  const buckets = new Map()

  return {
    consume(key, limit, windowMs, now) {
      const windowStart = now - windowMs
      const timestamps = (buckets.get(key) ?? []).filter((timestamp) => timestamp > windowStart)

      if (timestamps.length >= limit) {
        const oldest = timestamps[0]
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs: Math.max(0, oldest + windowMs - now),
        }
      }

      timestamps.push(now)
      buckets.set(key, timestamps)

      // Opportunistic cleanup so the map does not grow forever.
      if (buckets.size > 5000) {
        for (const [bucketKey, bucket] of buckets) {
          if (!bucket.some((timestamp) => timestamp > windowStart)) buckets.delete(bucketKey)
        }
      }

      return { allowed: true, remaining: Math.max(0, limit - timestamps.length), retryAfterMs: 0 }
    },
  }
}

export function createExtractHandler(options = {}) {
  const apiKey = options.apiKey ?? readEnvValue('GEMINI_API_KEY')
  const model = options.model ?? readEnvValue('GEMINI_MODEL') ?? DEFAULT_MODEL
  const deviceLimit = Number(options.deviceLimit ?? readEnvNumber('EXTRACT_DEVICE_LIMIT', 10))
  const ipLimit = Number(options.ipLimit ?? readEnvNumber('EXTRACT_IP_LIMIT', 30))
  const windowMs = Number(options.windowMs ?? readEnvNumber('EXTRACT_WINDOW_MS', 60 * 60 * 1000))
  const timeoutMs = Number(
    options.timeoutMs ?? readEnvNumber('EXTRACT_TIMEOUT_MS', DEFAULT_TIMEOUT_MS),
  )
  const fetchImpl = options.fetchImpl ?? fetch
  const now = options.now ?? (() => Date.now())
  const corsOrigin = options.corsOrigin ?? readEnvValue('CORS_ORIGIN')
  const limiter = createSlidingWindow()

  return async function handleExtract(req, res) {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const isCatalog = url.pathname === '/api/catalog'
    const isExtract = url.pathname === '/api/extract'
    const isReport = url.pathname === '/api/report'
    if (!isCatalog && !isExtract && !isReport) return false

    if (corsOrigin) {
      res.setHeader('Access-Control-Allow-Origin', corsOrigin)
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Device-Id')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    }

    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      res.end()
      return true
    }

    if (isCatalog) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendError(
          res,
          405,
          'method_not_allowed',
          'Use GET for this endpoint.',
          {},
          { Allow: 'GET, HEAD, OPTIONS' },
        )
        return true
      }
      sendJson(res, 200, CATALOG)
      return true
    }

    if (req.method !== 'POST') {
      sendError(res, 405, 'method_not_allowed', 'Use POST for this endpoint.', {}, { Allow: 'POST, OPTIONS' })
      return true
    }

    if (isReport) {
      let body
      try {
        body = await readBody(req, MAX_REPORT_BODY_BYTES)
      } catch (error) {
        sendError(res, error.status ?? 400, 'invalid_request', error.message ?? 'Invalid request body.')
        return true
      }

      try {
        const lines = validateReportPayload(body)
        sendJson(res, 200, buildReport(lines))
      } catch (error) {
        if (error instanceof ReportValidationError) {
          sendError(res, 400, 'invalid_request', error.message)
        } else {
          throw error
        }
      }
      return true
    }

    if (!apiKey) {
      sendError(
        res,
        503,
        'not_configured',
        'AI extraction is not configured on this server yet. Add GEMINI_API_KEY to the environment.',
      )
      return true
    }

    let body
    try {
      body = await readBody(req)
    } catch (error) {
      sendError(res, error.status ?? 400, 'invalid_request', error.message ?? 'Invalid request body.')
      return true
    }

    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    if (!text || text.length > MAX_TEXT_LENGTH) {
      sendError(
        res,
        400,
        'invalid_request',
        `Send a "text" field between 1 and ${MAX_TEXT_LENGTH} characters.`,
      )
      return true
    }

    const ip = getClientIp(req)
    const deviceId = getDeviceId(req) || `ip:${ip}`
    const deviceCheck = limiter.consume(`device:${deviceId}`, deviceLimit, windowMs, now())
    const ipCheck = limiter.consume(`ip:${ip}`, ipLimit, windowMs, now())

    if (!deviceCheck.allowed || !ipCheck.allowed) {
      const retryAfterMs = Math.max(deviceCheck.retryAfterMs, ipCheck.retryAfterMs)
      sendError(
        res,
        429,
        'rate_limited',
        'Too many AI extraction requests. Try again later.',
        { retryAfterMs, limit: deviceCheck.allowed ? ipLimit : deviceLimit },
        { 'Retry-After': String(Math.max(1, Math.ceil(retryAfterMs / 1000))) },
      )
      return true
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`

    let response
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: 'You convert plain-English LLM workload descriptions into strict JSON for a cost calculator. Never calculate prices. Reply with JSON only.',
              },
            ],
          },
          contents: [{ role: 'user', parts: [{ text: buildPrompt(text) }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      const timedOut =
        error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')
      sendError(
        res,
        504,
        'network',
        timedOut
          ? 'Gemini took too long to respond. Try again in a moment.'
          : 'Could not reach Gemini. Try again in a moment.',
      )
      return true
    }

    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    if (!response.ok) {
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        sendError(
          res,
          502,
          'invalid_key',
          'The server Gemini key was rejected. Check GEMINI_API_KEY and that the Gemini API is enabled.',
        )
        return true
      }
      if (response.status === 429) {
        sendError(res, 429, 'rate_limited', 'Gemini quota exceeded. Try again later.')
        return true
      }
      const apiMessage = payload?.error?.message
      sendError(
        res,
        502,
        'api',
        typeof apiMessage === 'string' && apiMessage
          ? `Gemini request failed: ${apiMessage}`
          : `Gemini request failed with status ${response.status}.`,
      )
      return true
    }

    const replyText =
      payload?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('')
        .trim() ?? ''

    if (!replyText) {
      sendError(res, 502, 'invalid_response', 'Gemini returned an empty response. Try again.')
      return true
    }

    let extracted
    try {
      extracted = JSON.parse(stripCodeFences(replyText))
    } catch {
      sendError(res, 502, 'invalid_response', 'Gemini returned invalid JSON. Try again.')
      return true
    }

    if (!Array.isArray(extracted?.lines) || extracted.lines.length === 0) {
      sendError(res, 502, 'invalid_response', 'Gemini did not return any workload lines. Try again.')
      return true
    }

    sendJson(res, 200, {
      lines: extracted.lines,
      remaining: deviceCheck.remaining,
      limit: deviceLimit,
    })
    return true
  }
}
