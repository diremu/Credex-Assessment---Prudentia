import { z } from 'zod'
import type { WorkloadLine } from './workload'

const REPORT_ENDPOINT = '/api/report'
export const SHARE_PARAM = 'w'

const numberOrNull = z.number().finite().nullable()

const modelSummarySchema = z.object({
  provider: z.string(),
  providerLabel: z.string(),
  model: z.string(),
  modelLabel: z.string(),
  tier: z.string().nullable(),
})

const reportLineSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.string(),
  model: z.string(),
  customModel: z.string(),
  currentModel: modelSummarySchema,
  recommendedModel: modelSummarySchema.nullable(),
  modelChanged: z.boolean(),
  pricingAvailable: z.boolean(),
  pricingNote: z.string().nullable(),
  baselineMonthlyCost: numberOrNull,
  optimizedMonthlyCost: numberOrNull,
  monthlySavings: numberOrNull,
  levers: z.object({
    modelDowngrade: numberOrNull,
    promptCaching: numberOrNull,
    batchPricing: numberOrNull,
  }),
  inputs: z.object({
    requestsPerMonth: z.number(),
    avgInputTokens: z.number(),
    avgOutputTokens: z.number(),
    taskType: z.string(),
    qualityRequirement: z.string(),
    repeatedPrefixShare: z.number(),
    batchEligibleShare: z.number(),
  }),
})

const reportLeversSchema = z.object({
  id: z.string(),
  label: z.string(),
  saving: z.number().finite(),
})

const reportSchema = z.object({
  pricingAsOf: z.string().min(1),
  currency: z.literal('USD'),
  totals: z.object({
    baselineMonthlyCost: z.number().finite(),
    optimizedMonthlyCost: z.number().finite(),
    monthlySavings: z.number().finite(),
    annualSavings: z.number().finite(),
    savingsPercent: z.number().finite(),
    totalLines: z.number().int().nonnegative(),
    pricedLines: z.number().int().nonnegative(),
    unpricedLines: z.number().int().nonnegative(),
  }),
  levers: z.array(reportLeversSchema),
  lines: z.array(reportLineSchema),
})

export type ReportModelSummary = z.infer<typeof modelSummarySchema>
export type ReportLine = z.infer<typeof reportLineSchema>
export type ReportLever = z.infer<typeof reportLeversSchema>
export type CostReport = z.infer<typeof reportSchema>

export type ReportErrorCode = 'network' | 'invalid_response' | 'api'

export class ReportError extends Error {
  readonly code: ReportErrorCode

  constructor(message: string, code: ReportErrorCode) {
    super(message)
    this.name = 'ReportError'
    this.code = code
  }
}

export interface FetchReportOptions {
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Send workload lines to Prudentia's backend and receive the deterministic
 * list-price cost report. Prices are never calculated in the browser.
 */
export async function fetchReport(
  lines: WorkloadLine[],
  { signal, fetchImpl = fetch }: FetchReportOptions = {},
): Promise<CostReport> {
  const payload = {
    lines: lines.map((line) => ({
      id: line.id,
      name: line.name,
      provider: line.provider,
      model: line.model,
      customModel: line.customModel ?? '',
      requestsPerMonth: line.requestsPerMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
    })),
  }

  let response: Response
  try {
    response = await fetchImpl(REPORT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify(payload),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ReportError(
      'Could not reach the pricing service. Check your connection and try again.',
      'network',
    )
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const serverMessage =
      isRecord(body) && isRecord(body.error) && typeof body.error.message === 'string'
        ? body.error.message
        : ''
    throw new ReportError(
      serverMessage || `The pricing service failed (status ${response.status}).`,
      'api',
    )
  }

  const parsed = reportSchema.safeParse(body)
  if (!parsed.success) {
    throw new ReportError(
      'The pricing service returned data in an unexpected shape.',
      'invalid_response',
    )
  }

  return parsed.data
}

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
  v: z.literal(1),
  lines: z.array(sharedLineSchema).min(1).max(100),
})

type SharedLine = z.infer<typeof sharedLineSchema>

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid base64url data.')
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

function toSharedLine(line: WorkloadLine): SharedLine {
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
export function encodeShareLines(lines: WorkloadLine[]): string {
  const payload = {
    v: 1 as const,
    lines: lines.slice(0, 100).map(toSharedLine),
  }
  const parsed = sharePayloadSchema.parse(payload)
  return toBase64Url(new TextEncoder().encode(JSON.stringify(parsed)))
}

/** Decode and validate a share token. Returns null when it is malformed. */
export function decodeShareLines(token: string): WorkloadLine[] | null {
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

/**
 * Read shared workload lines from a URL search string.
 * Returns undefined when the search has no share payload, or null when the
 * payload is present but invalid.
 */
export function parseSharedSearch(search: string): WorkloadLine[] | null | undefined {
  const token = new URLSearchParams(search).get(SHARE_PARAM)
  if (token === null) return undefined
  return decodeShareLines(token)
}

/** Build an absolute, self-contained report URL for the given workload lines. */
export function buildShareUrl(lines: WorkloadLine[], origin = window.location.origin): string {
  const url = new URL('/report', origin)
  url.searchParams.set(SHARE_PARAM, encodeShareLines(lines))
  return url.toString()
}
