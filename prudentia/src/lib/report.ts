import { z } from 'zod'
import {
  decodeShareLines,
  encodeShareLines,
  SHARE_PARAM,
} from '../../shared/share.mjs'
import type { WorkloadLine } from './workload'

const REPORT_ENDPOINT = '/api/report'
export { decodeShareLines, encodeShareLines, SHARE_PARAM }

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
