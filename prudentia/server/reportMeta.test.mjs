import { describe, expect, it } from 'vitest'
import { decodeShareLines, encodeShareLines } from '../shared/share.mjs'
import { buildReport } from './costEngine.mjs'
import {
  applyMeta,
  buildDefaultMeta,
  buildInvalidShareMeta,
  buildReportMeta,
  formatPricingDate,
  formatUsd,
} from './reportMeta.mjs'

const LINE = {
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
}

function buildFromToken(token, suffix = '') {
  const decoded = decodeShareLines(token)
  expect(decoded).not.toBeNull()
  const report = buildReport(decoded)
  const tags = buildReportMeta({
    report,
    pageUrl: `https://prudentia.example/report?w=${token}${suffix}`,
    imageUrl: 'https://prudentia.example/og-image.png',
  })
  return { report, tags }
}

describe('server share token decoding', () => {
  it('decodes tokens produced by the browser codec and rejects malformed ones', () => {
    const token = encodeShareLines([{ ...LINE, name: 'Support café ☕' }])
    const decoded = decodeShareLines(token)

    expect(decoded).toHaveLength(1)
    expect(decoded[0]).toMatchObject({
      id: 'shared-1',
      name: 'Support café ☕',
      provider: 'openai',
      model: 'gpt-6.3-astra',
      requestsPerMonth: 10_000,
      qualityRequirement: 'good_enough',
    })

    expect(decodeShareLines('not base64!')).toBeNull()
    expect(decodeShareLines('')).toBeNull()
    expect(decodeShareLines('e30')).toBeNull()
  })
})

describe('per-report link previews', () => {
  it('renders deterministic totals, top lever, and absolute social tags', () => {
    const token = encodeShareLines([LINE])
    const { report, tags } = buildFromToken(token)

    expect(report.totals.monthlySavings).toBeGreaterThan(1)

    const savings = formatUsd(report.totals.monthlySavings)
    const baseline = formatUsd(report.totals.baselineMonthlyCost)
    const optimized = formatUsd(report.totals.optimizedMonthlyCost)
    const percent = Math.round(report.totals.savingsPercent)
    const pricingDate = formatPricingDate(report.pricingAsOf)

    expect(tags).toContain(`<title>Save ${savings}/mo on LLM costs · Prudentia</title>`)
    expect(tags).toContain(`content="Save ${savings}/mo on LLM costs · Prudentia"`)
    expect(tags).toContain(`1 workload line across OpenAI · ${baseline}/mo → ${optimized}/mo (−${percent}%)`)
    expect(tags).toContain('Biggest lever:')
    expect(tags).toContain(`List prices as of ${pricingDate}.`)
    expect(tags).toContain(
      `<link rel="canonical" href="https://prudentia.example/report?w=${token}" />`,
    )
    expect(tags).toContain('<meta property="og:url" content="https://prudentia.example/report?w=')
    expect(tags).toContain('<meta property="og:image" content="https://prudentia.example/og-image.png" />')
    expect(tags).toContain('<meta property="og:image:width" content="1200" />')
    expect(tags).toContain('<meta property="og:image:height" content="630" />')
    expect(tags).toContain('<meta name="twitter:card" content="summary_large_image" />')
    expect(tags).toContain('<meta name="twitter:image" content="https://prudentia.example/og-image.png" />')
    expect(tags).not.toContain('noindex')
  })

  it('describes reports whose models have no deterministic price', () => {
    const token = encodeShareLines([{ ...LINE, model: 'other', customModel: 'my-in-house-model' }])
    const { report, tags } = buildFromToken(token)

    expect(report.totals.pricedLines).toBe(0)
    expect(tags).toContain('<title>LLM cost report · Prudentia</title>')
    expect(tags).toContain('custom models are excluded from deterministic list pricing')
    expect(tags).not.toContain('Biggest lever:')
  })

  it('escapes HTML in URLs and leaves no raw ampersands in attributes', () => {
    const token = encodeShareLines([LINE])
    const { tags } = buildFromToken(token, '&utm_source=test')

    expect(tags).toContain('?w=' + token + '&amp;utm_source=test')
    expect(tags).not.toContain(token + '&utm_source=test')
  })
})

describe('default, invalid, and applied metadata', () => {
  const urls = {
    pageUrl: 'https://prudentia.example/optimize',
    imageUrl: 'https://prudentia.example/og-image.png',
  }

  it('includes absolute image metadata on default pages', () => {
    const tags = buildDefaultMeta(urls)
    expect(tags).toContain('<title>Prudentia — LLM cost savings report</title>')
    expect(tags).toContain(`<meta property="og:image" content="${urls.imageUrl}" />`)
    expect(tags).toContain('<meta name="twitter:card" content="summary_large_image" />')
    expect(tags).not.toContain('noindex')
  })

  it('marks invalid share links as noindex with a clear title', () => {
    const tags = buildInvalidShareMeta(urls)
    expect(tags).toContain('<title>Invalid report link · Prudentia</title>')
    expect(tags).toContain('<meta name="robots" content="noindex" />')
  })

  it('replaces only the marker block in the built HTML', () => {
    const html = [
      '<!doctype html>',
      '<html lang="en">',
      '  <head>',
      '    <!--prudentia:meta:start-->',
      '    <title>Old title</title>',
      '    <!--prudentia:meta:end-->',
      '  </head>',
      '</html>',
    ].join('\n')
    const tags = buildDefaultMeta(urls)
    const result = applyMeta(html, tags)

    expect(result).not.toContain('Old title')
    expect(result).toContain('<!--prudentia:meta:start-->')
    expect(result).toContain(tags)
    expect(result).toContain('</html>')
    expect(applyMeta('<head></head>', tags)).toBe('<head></head>')
  })
})
