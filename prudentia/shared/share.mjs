import { z } from 'zod'

/**
 * Workload share-link codec used by both the browser and the Node server.
 *
 * A share token is base64url-encoded JSON containing only the workload inputs
 * needed to reproduce a deterministic report. The server decodes the same
 * token to render per-report link previews without storing any user data.
 */

export const SHARE_PARAM = 'w'
export const SHARE_VERSION = 1

const MAX_TOKEN_LENGTH = 64 * 1024

const sharedLineSchema = z.object({
  n: z.string().max(60),
  p: z.string().min(1).max(80),
  m: z.string().min(1).max(120),
  c: z.string().max(80).optional().default(''),
  r: z.number().int().nonnegative().max(1_000_000_000),
  i: z.number().int().nonnegative().max(100_000_000),
  o: z.number().int().nonnegative().max(100_000_000),
  t: z.string().min(1).max(60),
  q: z.string().min(1).max(60),
  x: z.number().min(0).max(100),
  b: z.number().min(0).max(100),
})

const sharePayloadSchema = z.object({
  v: z.literal(SHARE_VERSION),
  lines: z.array(sharedLineSchema).min(1).max(100),
})

function toBase64Url(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid base64url data.')
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

function toSharedLine(line) {
  return {
    n: line.name.slice(0, 60),
    p: line.provider.slice(0, 80),
    m: line.model.slice(0, 120),
    c: (line.customModel ?? '').slice(0, 80),
    r: Math.max(0, Math.round(line.requestsPerMonth)),
    i: Math.max(0, Math.round(line.avgInputTokens)),
    o: Math.max(0, Math.round(line.avgOutputTokens)),
    t: line.taskType.slice(0, 60),
    q: line.qualityRequirement.slice(0, 60),
    x: Math.min(100, Math.max(0, Math.round(line.repeatedPrefixShare))),
    b: Math.min(100, Math.max(0, Math.round(line.batchEligibleShare))),
  }
}

/** Encode workload lines into a compact, URL-safe share token. */
export function encodeShareLines(lines) {
  const payload = {
    v: SHARE_VERSION,
    lines: lines.slice(0, 100).map(toSharedLine),
  }
  const parsed = sharePayloadSchema.parse(payload)
  return toBase64Url(new TextEncoder().encode(JSON.stringify(parsed)))
}

/** Decode and validate a share token. Returns null when it is malformed. */
export function decodeShareLines(token) {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return null
  }
  try {
    const json = new TextDecoder().decode(fromBase64Url(token))
    const parsed = sharePayloadSchema.safeParse(JSON.parse(json))
    if (!parsed.success) return null
    return parsed.data.lines.map((shared, index) => ({
      id: `shared-${index + 1}`,
      name: shared.n,
      provider: shared.p,
      model: shared.m,
      customModel: shared.c,
      requestsPerMonth: shared.r,
      avgInputTokens: shared.i,
      avgOutputTokens: shared.o,
      taskType: shared.t,
      qualityRequirement: shared.q,
      repeatedPrefixShare: shared.x,
      batchEligibleShare: shared.b,
      inferredFields: [],
    }))
  } catch {
    return null
  }
}
