import { describe, expect, it, vi } from 'vitest'
import type { Catalog } from './catalog'
import {
  extractWorkloadLines,
  GeminiError,
  parseGeminiExtraction,
} from './gemini'
import { ALL_WORKLOAD_FIELDS } from './workload'

const catalog: Catalog = {
  providers: [
    {
      id: 'openai',
      label: 'OpenAI',
      models: [
        { id: 'gpt-6.2-sol', label: 'GPT-6.2 Sol', desc: '' },
        { id: 'other', label: 'Other (not listed)', desc: '' },
      ],
    },
    {
      id: 'anthropic',
      label: 'Anthropic',
      models: [{ id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', desc: '' }],
    },
  ],
  taskTypes: [{ id: 'chat', label: 'Chat assistant' }],
  qualityRequirements: [{ id: 'good_enough', label: 'Good enough is fine' }],
  defaults: {
    name: 'Support bot',
    provider: 'openai',
    model: 'gpt-6.2-sol',
    requestsPerMonth: 40000,
    avgInputTokens: 1200,
    avgOutputTokens: 300,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 50,
    batchEligibleShare: 0,
  },
}

const validLine = {
  name: 'Support bot',
  provider: 'openai',
  model: 'gpt-6.2-sol',
  customModel: '',
  requestsPerMonth: 40000.4,
  avgInputTokens: 1200,
  avgOutputTokens: 300,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixShare: 50,
  batchEligibleShare: 0,
}

describe('parseGeminiExtraction', () => {
  it('normalizes counts and marks every field as inferred', () => {
    const lines = parseGeminiExtraction(JSON.stringify({ lines: [validLine] }), catalog)

    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({
      name: 'Support bot',
      provider: 'openai',
      model: 'gpt-6.2-sol',
      requestsPerMonth: 40000,
      avgInputTokens: 1200,
      avgOutputTokens: 300,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 50,
      batchEligibleShare: 0,
    })
    expect(lines[0].inferredFields).toEqual(expect.arrayContaining([...ALL_WORKLOAD_FIELDS]))
  })

  it('maps unlisted models to other with the original model name', () => {
    const [line] = parseGeminiExtraction(
      JSON.stringify({
        lines: [{ ...validLine, model: 'gpt-4o', customModel: '' }],
      }),
      catalog,
    )

    expect(line.model).toBe('other')
    expect(line.customModel).toBe('gpt-4o')
  })

  it('clamps percentages into the 0-100 range', () => {
    const [line] = parseGeminiExtraction(
      JSON.stringify({
        lines: [{ ...validLine, repeatedPrefixShare: 140, batchEligibleShare: -5 }],
      }),
      catalog,
    )

    expect(line.repeatedPrefixShare).toBe(100)
    expect(line.batchEligibleShare).toBe(0)
  })

  it('rejects malformed, empty, or out-of-catalog responses', () => {
    expect(() => parseGeminiExtraction('not json', catalog)).toThrowError(GeminiError)
    expect(() => parseGeminiExtraction(JSON.stringify({ lines: [] }), catalog)).toThrowError(
      GeminiError,
    )
    expect(() =>
      parseGeminiExtraction(
        JSON.stringify({ lines: [{ ...validLine, provider: 'nope' }] }),
        catalog,
      ),
    ).toThrowError(GeminiError)
  })
})

describe('extractWorkloadLines', () => {
  it('sends the description and device ID to the backend and returns parsed lines', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        lines: [validLine],
        remaining: 9,
        limit: 10,
      }),
    }))

    const result = await extractWorkloadLines({
      text: 'A support bot on GPT-6.2 Sol handles 40k chats a month.',
      deviceId: 'dev-123',
      catalog,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    })

    expect(result.lines).toHaveLength(1)
    expect(result.remaining).toBe(9)
    expect(result.limit).toBe(10)
    expect(fetchImpl).toHaveBeenCalledTimes(1)

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/extract')
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>)['X-Device-Id']).toBe('dev-123')

    const body = JSON.parse(String(init.body))
    expect(body.text).toContain('A support bot on GPT-6.2 Sol')
  })

  it('maps backend 429 and 503 responses to friendly errors', async () => {
    const limited = (async () => ({
      ok: false,
      status: 429,
      json: async () => ({
        error: { code: 'rate_limited', message: 'Too many AI extraction requests.' },
      }),
    })) as unknown as typeof fetch

    await expect(
      extractWorkloadLines({ text: 'chat bot', deviceId: 'dev-1', catalog, fetchImpl: limited }),
    ).rejects.toMatchObject({ code: 'rate_limited', message: 'Too many AI extraction requests.' })

    const notConfigured = (async () => ({
      ok: false,
      status: 503,
      json: async () => ({
        error: { code: 'not_configured', message: 'AI extraction is not configured.' },
      }),
    })) as unknown as typeof fetch

    await expect(
      extractWorkloadLines({ text: 'chat bot', deviceId: 'dev-1', catalog, fetchImpl: notConfigured }),
    ).rejects.toMatchObject({ code: 'not_configured' })
  })

  it('rejects an empty description before calling the backend', async () => {
    const fetchImpl = vi.fn()
    await expect(
      extractWorkloadLines({
        text: '   ',
        deviceId: 'dev-1',
        catalog,
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ code: 'api' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
