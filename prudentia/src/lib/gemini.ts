import { z } from 'zod'
import type { Catalog } from './catalog'
import {
  ALL_WORKLOAD_FIELDS,
  createWorkloadLine,
  type WorkloadLine,
} from './workload'

const EXTRACT_ENDPOINT = '/api/extract'

function toEnumValues(values: string[]): [string, ...string[]] {
  if (values.length === 0) throw new Error('Catalog is missing required options.')
  return values as [string, ...string[]]
}

function buildLineSchema(catalog: Catalog) {
  return z.object({
    name: z.string().trim().min(1).max(60),
    provider: z.enum(toEnumValues(catalog.providers.map((provider) => provider.id))),
    model: z.string().trim().min(1).max(80),
    customModel: z.string().trim().max(80).optional().default(''),
    requestsPerMonth: z.coerce.number().finite().nonnegative(),
    avgInputTokens: z.coerce.number().finite().nonnegative(),
    avgOutputTokens: z.coerce.number().finite().nonnegative(),
    taskType: z.enum(toEnumValues(catalog.taskTypes.map((task) => task.id))),
    qualityRequirement: z.enum(
      toEnumValues(catalog.qualityRequirements.map((item) => item.id)),
    ),
    repeatedPrefixShare: z.coerce.number().finite(),
    batchEligibleShare: z.coerce.number().finite(),
  })
}

function clampInt(value: number): number {
  return Math.max(0, Math.round(value))
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)))
}

function normalizeModel(
  raw: { provider: string; model: string; customModel: string },
  catalog: Catalog,
): { model: string; customModel: string } {
  const provider = catalog.providers.find((item) => item.id === raw.provider)
  const exact = provider?.models.find((option) => option.id === raw.model)
  if (exact) {
    return {
      model: exact.id,
      customModel: exact.id === 'other' ? raw.customModel.trim() : '',
    }
  }

  return {
    model: 'other',
    customModel: (raw.customModel.trim() || raw.model).slice(0, 80),
  }
}

/** Convert Gemini output (from the backend) into validated store lines. */
export function parseGeminiExtraction(rawText: string, catalog: Catalog): WorkloadLine[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new GeminiError('The AI service returned a response that was not valid JSON.', 'invalid_response')
  }

  const schema = z.object({
    lines: z.array(buildLineSchema(catalog)).min(1).max(20),
  })
  const result = schema.safeParse(parsed)
  if (!result.success) {
    throw new GeminiError(
      'The AI service returned workload data in an unexpected shape. Try rephrasing your description.',
      'invalid_response',
    )
  }

  return result.data.lines.map((raw) => {
    const model = normalizeModel(raw, catalog)
    return createWorkloadLine(catalog, {
      name: raw.name.slice(0, 60),
      provider: raw.provider,
      model: model.model,
      customModel: model.customModel || undefined,
      requestsPerMonth: clampInt(raw.requestsPerMonth),
      avgInputTokens: clampInt(raw.avgInputTokens),
      avgOutputTokens: clampInt(raw.avgOutputTokens),
      taskType: raw.taskType,
      qualityRequirement: raw.qualityRequirement,
      repeatedPrefixShare: clampPercent(raw.repeatedPrefixShare),
      batchEligibleShare: clampPercent(raw.batchEligibleShare),
      inferredFields: [...ALL_WORKLOAD_FIELDS],
    })
  })
}

export type GeminiErrorCode =
  | 'rate_limited'
  | 'network'
  | 'invalid_response'
  | 'not_configured'
  | 'api'

export class GeminiError extends Error {
  readonly code: GeminiErrorCode

  constructor(message: string, code: GeminiErrorCode) {
    super(message)
    this.name = 'GeminiError'
    this.code = code
  }
}

export interface ExtractionResult {
  lines: WorkloadLine[]
  remaining: number
  limit: number
}

export interface ExtractWorkloadOptions {
  text: string
  deviceId: string
  catalog: Catalog
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Send the description to Prudentia's backend, which holds the Gemini key and
 * enforces rate limits per device ID. Returns validated workload lines.
 */
export async function extractWorkloadLines({
  text,
  deviceId,
  catalog,
  signal,
  fetchImpl = fetch,
}: ExtractWorkloadOptions): Promise<ExtractionResult> {
  const description = text.trim()
  if (!description) {
    throw new GeminiError('Describe your workload before extracting.', 'api')
  }

  let response: Response
  try {
    response = await fetchImpl(EXTRACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': deviceId,
      },
      signal,
      body: JSON.stringify({ text: description }),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new GeminiError(
      'Could not reach the extraction service. Check your connection and try again.',
      'network',
    )
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  const errorRecord = isRecord(payload) && isRecord(payload.error) ? payload.error : null
  const serverMessage =
    errorRecord && typeof errorRecord.message === 'string' ? errorRecord.message : ''

  if (!response.ok) {
    if (response.status === 429) {
      throw new GeminiError(
        serverMessage || 'Too many extraction requests. Wait a moment and try again.',
        'rate_limited',
      )
    }
    if (response.status === 503) {
      throw new GeminiError(
        serverMessage || 'AI extraction is not configured on the server yet.',
        'not_configured',
      )
    }
    throw new GeminiError(
      serverMessage || `The extraction service failed (status ${response.status}).`,
      'api',
    )
  }

  if (!isRecord(payload)) {
    throw new GeminiError('The extraction service returned an empty response.', 'invalid_response')
  }

  const lines = parseGeminiExtraction(JSON.stringify({ lines: payload.lines }), catalog)
  const remaining = typeof payload.remaining === 'number' ? Math.max(0, payload.remaining) : 0
  const limit = typeof payload.limit === 'number' && payload.limit > 0 ? payload.limit : 10

  return { lines, remaining, limit }
}
