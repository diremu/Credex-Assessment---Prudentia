import http from 'node:http'
import { describe, expect, it } from 'vitest'
import { CATALOG } from './catalog.mjs'
import {
  buildReport,
  ReportValidationError,
  validateReportPayload,
} from './costEngine.mjs'
import { createExtractHandler } from './extractHandler.mjs'
import {
  getContextRates,
  getPricingRate,
  PRICING_AS_OF,
  PRICING_RATES,
} from './pricing.mjs'

function makeLine(overrides = {}) {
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
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
    ...overrides,
  }
}

function reportFor(overrides = {}) {
  return buildReport([makeLine(overrides)])
}

describe('pricing table', () => {
  it('prices every listed catalog model and no orphaned rates', () => {
    const catalogKeys = new Set()
    for (const provider of CATALOG.providers) {
      for (const model of provider.models) {
        if (model.id === 'other') continue
        const key = `${provider.id}:${model.id}`
        catalogKeys.add(key)
        expect(getPricingRate(provider.id, model.id), key).not.toBeNull()
      }
    }

    expect(new Set(Object.keys(PRICING_RATES))).toEqual(catalogKeys)
  })

  it('applies request-size thresholds with the documented boundary rules', () => {
    const openai = getPricingRate('openai', 'gpt-6.3-astra')
    expect(getContextRates(openai, 272_000)).toMatchObject({ input: 8, output: 40 })
    expect(getContextRates(openai, 272_001)).toMatchObject({ input: 16, output: 60 })

    const xai = getPricingRate('xai', 'grok-4.7')
    expect(getContextRates(xai, 199_999)).toMatchObject({ input: 2, output: 6 })
    expect(getContextRates(xai, 200_000)).toMatchObject({ input: 4, output: 12 })

    const haiku = getPricingRate('anthropic', 'claude-haiku-5-5')
    expect(getContextRates(haiku, 100_000)).toMatchObject({ input: 0.1, output: 0.5 })
    expect(getContextRates(haiku, 100_001)).toMatchObject({ input: 0.5, output: 2.5 })
  })
})

describe('buildReport', () => {
  it('reports a deterministic baseline and picks the cheapest model on the quality floor', () => {
    const report = reportFor()

    expect(report.pricingAsOf).toBe(PRICING_AS_OF)
    expect(report.totals).toMatchObject({
      baselineMonthlyCost: 120,
      optimizedMonthlyCost: 2.7,
      monthlySavings: 117.3,
      annualSavings: 1407.6,
      savingsPercent: 98,
      totalLines: 1,
      pricedLines: 1,
      unpricedLines: 0,
    })
    // Mistral 5 Flash beats OpenAI's cheaper same-provider mid-tier option.
    expect(report.lines[0].recommendedModel).toMatchObject({
      provider: 'mistral',
      model: 'mistral-5-flash',
      tier: 'mid',
    })
    expect(report.lines[0].levers).toEqual({
      modelDowngrade: 117.3,
      promptCaching: 0,
      batchPricing: 0,
    })
  })

  it('stacks prompt caching and batch pricing on the downgraded model without double counting', () => {
    const report = reportFor({ repeatedPrefixShare: 50, batchEligibleShare: 40 })
    const line = report.lines[0]

    // $2.70 after model downgrade, $0.93 saved by caching, then 50% batch pricing
    // on the cached cost for 40% of requests.
    expect(line.levers).toEqual({
      modelDowngrade: 117.3,
      promptCaching: 0.93,
      batchPricing: 0.36,
    })
    expect(line.baselineMonthlyCost).toBe(120)
    expect(line.optimizedMonthlyCost).toBe(1.41)
    expect(line.monthlySavings).toBe(118.59)
    expect(report.totals.savingsPercent).toBe(99)
  })

  it('compares same-tier alternatives when the current model sits below the requested floor', () => {
    const report = reportFor({
      provider: 'anthropic',
      model: 'claude-haiku-5-5',
      qualityRequirement: 'good_enough',
    })
    const line = report.lines[0]

    expect(line.recommendedModel).toMatchObject({
      provider: 'groq',
      model: 'llama-3.1-8b-instant',
      tier: 'small',
    })
    expect(line.modelChanged).toBe(true)
    expect(line.monthlySavings).toBe(0.92)
  })

  it('does not stack Groq batch pricing on top of prompt caching', () => {
    const report = reportFor({
      provider: 'groq',
      model: 'openai/gpt-oss-120b',
      qualityRequirement: 'must_stay_frontier',
      avgOutputTokens: 0,
      requestsPerMonth: 40_000,
      repeatedPrefixShare: 50,
      batchEligibleShare: 50,
    })
    const line = report.lines[0]

    expect(line.recommendedModel).toMatchObject({
      provider: 'groq',
      model: 'openai/gpt-oss-120b',
    })
    expect(line.modelChanged).toBe(false)
    expect(line.baselineMonthlyCost).toBe(13.2)
    // Caching saves $3.30. Batch is 50% off the full rate on eligible requests,
    // which replaces (not multiplies) their cache discount, adding $1.65.
    expect(line.levers).toEqual({
      modelDowngrade: 0,
      promptCaching: 3.3,
      batchPricing: 1.65,
    })
    expect(line.optimizedMonthlyCost).toBe(8.25)
  })

  it('prices xAI long-context requests at the higher rate for all tokens', () => {
    const report = reportFor({
      provider: 'xai',
      model: 'grok-4.7',
      avgInputTokens: 200_000,
      avgOutputTokens: 0,
      requestsPerMonth: 1,
    })

    expect(report.lines[0].baselineMonthlyCost).toBe(0.8)

    const below = reportFor({
      provider: 'xai',
      model: 'grok-4.7',
      avgInputTokens: 100_000,
      avgOutputTokens: 0,
      requestsPerMonth: 1,
    })
    expect(below.lines[0].baselineMonthlyCost).toBe(0.2)
  })

  it('uses DeepSeek peak rates and marks batch pricing unavailable', () => {
    const report = reportFor({
      provider: 'deepseek',
      model: 'deepseek-flash',
      requestsPerMonth: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
      repeatedPrefixShare: 0,
      batchEligibleShare: 100,
    })
    const line = report.lines[0]

    // Mistral 5 Flash is cheaper at the same tier, so the global comparison wins.
    expect(line.baselineMonthlyCost).toBe(15)
    expect(line.recommendedModel).toMatchObject({
      provider: 'mistral',
      model: 'mistral-5-flash',
    })
    expect(getPricingRate('deepseek', 'deepseek-flash')).toMatchObject({
      batchMultiplier: null,
      note: expect.stringMatching(/Peak rates shown/),
    })
  })

  it('picks the cheapest flagship across providers when frontier quality is required', () => {
    const report = reportFor({
      provider: 'anthropic',
      model: 'claude-opus-5-5',
      qualityRequirement: 'must_stay_frontier',
      requestsPerMonth: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 100,
      repeatedPrefixShare: 0,
    })
    const line = report.lines[0]

    expect(line.recommendedModel).toMatchObject({
      provider: 'groq',
      model: 'openai/gpt-oss-120b',
      tier: 'flagship',
    })
    expect(line.monthlySavings).toBe(55.99)
  })

  it('never recommends a model outside the quality floor', () => {
    const frontier = reportFor({
      provider: 'openai',
      model: 'gpt-6.3-astra',
      qualityRequirement: 'must_stay_frontier',
    })
    for (const line of frontier.lines) {
      expect(line.recommendedModel.tier).toBe('flagship')
    }

    const cheapest = reportFor({
      provider: 'openai',
      model: 'gpt-6.3-astra',
      qualityRequirement: 'cheapest_that_works',
    })
    expect(['flagship', 'mid', 'small']).toContain(cheapest.lines[0].recommendedModel.tier)
  })

  it('keeps unpriced custom models out of totals and explains why', () => {
    const report = buildReport([
      makeLine({ id: 'known' }),
      makeLine({
        id: 'custom',
        provider: 'openai',
        model: 'other',
        customModel: 'my-private-model',
      }),
    ])

    expect(report.totals).toMatchObject({
      baselineMonthlyCost: 120,
      optimizedMonthlyCost: 2.7,
      totalLines: 2,
      pricedLines: 1,
      unpricedLines: 1,
    })
    const custom = report.lines[1]
    expect(custom).toMatchObject({
      id: 'custom',
      pricingAvailable: false,
      pricingNote: expect.stringMatching(/No deterministic price/),
      baselineMonthlyCost: null,
      optimizedMonthlyCost: null,
      monthlySavings: null,
      recommendedModel: null,
    })
    expect(custom.levers).toEqual({
      modelDowngrade: null,
      promptCaching: null,
      batchPricing: null,
    })
  })

  it('handles zero-volume lines without dividing by zero', () => {
    const report = reportFor({
      requestsPerMonth: 0,
      avgInputTokens: 0,
      avgOutputTokens: 0,
    })

    expect(report.totals).toMatchObject({
      baselineMonthlyCost: 0,
      optimizedMonthlyCost: 0,
      monthlySavings: 0,
      savingsPercent: 0,
    })
  })

  it('is deterministic for identical input', () => {
    const line = makeLine({ repeatedPrefixShare: 50, batchEligibleShare: 25 })
    expect(buildReport([line])).toEqual(buildReport([line]))
  })
})

describe('validateReportPayload', () => {
  it('normalizes optional strings, rounds numbers, and clamps percentages', () => {
    const [line] = validateReportPayload({
      lines: [
        {
          name: '  Support bot  ',
          provider: 'openai',
          model: 'gpt-6.2-sol',
          requestsPerMonth: 100.6,
          avgInputTokens: 50.4,
          avgOutputTokens: 10.5,
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 140,
          batchEligibleShare: -10,
        },
      ],
    })

    expect(line).toMatchObject({
      id: 'line-1',
      name: 'Support bot',
      customModel: '',
      taskType: 'chat',
      requestsPerMonth: 101,
      avgInputTokens: 50,
      avgOutputTokens: 11,
      repeatedPrefixShare: 100,
      batchEligibleShare: 0,
    })
  })

  it('rejects malformed and out-of-range payloads', () => {
    const valid = makeLine()

    expect(() => validateReportPayload(null)).toThrow(ReportValidationError)
    expect(() => validateReportPayload({ lines: [] })).toThrow(ReportValidationError)
    expect(() => validateReportPayload({ lines: [null] })).toThrow(ReportValidationError)
    expect(() => validateReportPayload({ lines: [{ ...valid, provider: '' }] })).toThrow(
      /provider is required/,
    )
    expect(() =>
      validateReportPayload({ lines: [{ ...valid, qualityRequirement: 'unknown' }] }),
    ).toThrow(/qualityRequirement/)
    expect(() =>
      validateReportPayload({ lines: [{ ...valid, requestsPerMonth: '100' }] }),
    ).toThrow(/finite number/)
    expect(() =>
      validateReportPayload({ lines: [{ ...valid, requestsPerMonth: Number.NaN }] }),
    ).toThrow(/finite number/)
    expect(() =>
      validateReportPayload({ lines: [{ ...valid, requestsPerMonth: 1_000_000_001 }] }),
    ).toThrow(/at most/)
    expect(() =>
      validateReportPayload({ lines: [{ ...valid, avgInputTokens: 100_000_001 }] }),
    ).toThrow(/at most/)
    expect(() =>
      validateReportPayload({ lines: Array.from({ length: 101 }, () => valid) }),
    ).toThrow(/at most 100/)
  })
})

describe('POST /api/report', () => {
  async function withServer(run) {
    const handler = createExtractHandler({ apiKey: '' })
    const server = http.createServer(async (req, res) => {
      const handled = await handler(req, res)
      if (!handled) {
        res.statusCode = 404
        res.end()
      }
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address()
    try {
      await run(`http://127.0.0.1:${port}`)
    } finally {
      await new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      )
    }
  }

  it('returns a deterministic cost report and does not require a Gemini key', async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: [makeLine()] }),
      })

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body).toMatchObject({
        pricingAsOf: PRICING_AS_OF,
        currency: 'USD',
        totals: {
          baselineMonthlyCost: 120,
          optimizedMonthlyCost: 2.7,
          monthlySavings: 117.3,
        },
      })
      expect(body.levers.map((lever) => lever.id)).toEqual([
        'model_downgrade',
        'prompt_caching',
        'batch_pricing',
      ])
    })
  })

  it('returns structured 400 errors for invalid payloads and 405 for wrong methods', async () => {
    await withServer(async (baseUrl) => {
      const invalid = await fetch(`${baseUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: [] }),
      })
      expect(invalid.status).toBe(400)
      expect((await invalid.json()).error.code).toBe('invalid_request')

      const wrongMethod = await fetch(`${baseUrl}/api/report`)
      expect(wrongMethod.status).toBe(405)
    })
  })
})
