import { describe, expect, it, vi } from 'vitest'
import {
  buildShareUrl,
  decodeShareLines,
  encodeShareLines,
  fetchReport,
  parseSharedSearch,
  ReportError,
  SHARE_PARAM,
} from './report'
import type { WorkloadLine } from './workload'

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'line-1',
    name: 'Support bot',
    provider: 'openai',
    model: 'gpt-6.3-astra',
    customModel: '',
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 100,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 50,
    batchEligibleShare: 25,
    inferredFields: [],
    ...overrides,
  }
}

const reportResponse = {
  pricingAsOf: '2026-12-18',
  currency: 'USD',
  totals: {
    baselineMonthlyCost: 120,
    optimizedMonthlyCost: 8.2,
    monthlySavings: 111.8,
    annualSavings: 1341.6,
    savingsPercent: 93,
    totalLines: 1,
    pricedLines: 1,
    unpricedLines: 0,
  },
  levers: [
    { id: 'model_downgrade', label: 'Model downgrade', saving: 105 },
    { id: 'prompt_caching', label: 'Prompt caching', saving: 4.75 },
    { id: 'batch_pricing', label: 'Batch pricing', saving: 2.05 },
  ],
  lines: [
    {
      id: 'line-1',
      name: 'Support bot',
      provider: 'openai',
      model: 'gpt-6.3-astra',
      customModel: '',
      currentModel: {
        provider: 'openai',
        providerLabel: 'OpenAI',
        model: 'gpt-6.3-astra',
        modelLabel: 'GPT-6.3 Astra · flagship',
        tier: 'flagship',
      },
      recommendedModel: {
        provider: 'openai',
        providerLabel: 'OpenAI',
        model: 'gpt-6.1-terra',
        modelLabel: 'GPT-6.1 Terra · mid-tier',
        tier: 'mid',
      },
      modelChanged: true,
      pricingAvailable: true,
      pricingNote: null,
      baselineMonthlyCost: 120,
      optimizedMonthlyCost: 8.2,
      monthlySavings: 111.8,
      levers: { modelDowngrade: 105, promptCaching: 4.75, batchPricing: 2.05 },
      inputs: {
        requestsPerMonth: 10_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 100,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixShare: 50,
        batchEligibleShare: 25,
      },
    },
  ],
}

describe('shareable workload links', () => {
  it('round-trips workload lines, including unicode names', () => {
    const lines = [
      makeLine({ name: 'Support café ☕', customModel: 'my-model' }),
      makeLine({ id: 'line-2', name: 'Nightly tagging', provider: 'groq' }),
    ]

    const token = encodeShareLines(lines)
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/)

    const decoded = decodeShareLines(token)
    expect(decoded).toEqual([
      { ...lines[0], id: 'shared-1', inferredFields: [] },
      { ...lines[1], id: 'shared-2', inferredFields: [] },
    ])
  })

  it('rejects malformed, tampered, or unsupported share payloads', () => {
    expect(decodeShareLines('not base64!')).toBeNull()
    expect(decodeShareLines('')).toBeNull()

    const wrongVersion = btoa(JSON.stringify({ v: 2, lines: [] }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
    expect(decodeShareLines(wrongVersion)).toBeNull()

    const badLine = btoa(
      JSON.stringify({
        v: 1,
        lines: [
          {
            n: 'x',
            p: 'openai',
            m: 'gpt-6.2-sol',
            r: -5,
            i: 10,
            o: 10,
            t: 'chat',
            q: 'good_enough',
            x: 0,
            b: 0,
          },
        ],
      }),
    )
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
    expect(decodeShareLines(badLine)).toBeNull()
  })

  it('distinguishes a missing share param from an invalid one', () => {
    expect(parseSharedSearch('')).toBeUndefined()
    expect(parseSharedSearch('?foo=bar')).toBeUndefined()
    expect(parseSharedSearch(`?${SHARE_PARAM}=broken!`)).toBeNull()

    const token = encodeShareLines([makeLine()])
    expect(parseSharedSearch(`?${SHARE_PARAM}=${token}`)).toHaveLength(1)
  })

  it('builds an absolute report URL with the encoded workload', () => {
    const url = new URL(buildShareUrl([makeLine()], 'https://prudentia.example'))

    expect(url.origin).toBe('https://prudentia.example')
    expect(url.pathname).toBe('/report')
    expect(parseSharedSearch(url.search)).toHaveLength(1)
  })
})

describe('fetchReport', () => {
  it('posts workload lines to the backend and validates the response', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => reportResponse,
    }))

    const report = await fetchReport([makeLine({ inferredFields: ['name'] })], {
      fetchImpl: fetchImpl as unknown as typeof fetch,
    })

    expect(report).toEqual(reportResponse)
    expect(fetchImpl).toHaveBeenCalledTimes(1)

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/report')
    expect(init.method).toBe('POST')
    const body = JSON.parse(String(init.body))
    expect(body.lines).toEqual([
      {
        id: 'line-1',
        name: 'Support bot',
        provider: 'openai',
        model: 'gpt-6.3-astra',
        customModel: '',
        requestsPerMonth: 10_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 100,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixShare: 50,
        batchEligibleShare: 25,
      },
    ])
  })

  it('surfaces server validation messages and malformed responses', async () => {
    const rejected = (async () => ({
      ok: false,
      status: 400,
      json: async () => ({
        error: { code: 'invalid_request', message: 'Send at least one workload line.' },
      }),
    })) as unknown as typeof fetch
    await expect(fetchReport([makeLine()], { fetchImpl: rejected })).rejects.toMatchObject({
      name: 'ReportError',
      code: 'api',
      message: 'Send at least one workload line.',
    })

    const malformed = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({ totals: {} }),
    })) as unknown as typeof fetch
    await expect(fetchReport([makeLine()], { fetchImpl: malformed })).rejects.toBeInstanceOf(
      ReportError,
    )

    const offline = (async () => {
      throw new TypeError('fetch failed')
    }) as unknown as typeof fetch
    await expect(fetchReport([makeLine()], { fetchImpl: offline })).rejects.toMatchObject({
      code: 'network',
    })
  })

  it('rethrows abort errors so stale requests can be ignored', async () => {
    const aborted = (async () => {
      throw new DOMException('Aborted', 'AbortError')
    }) as unknown as typeof fetch

    await expect(
      fetchReport([makeLine()], { fetchImpl: aborted }),
    ).rejects.toMatchObject({ name: 'AbortError' })
  })
})
