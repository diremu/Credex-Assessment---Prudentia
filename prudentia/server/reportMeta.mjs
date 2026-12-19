/**
 * Server-rendered social metadata for Prudentia pages.
 *
 * Crawlers do not run the client app, so shared report links need their
 * preview tags written into the served HTML. Report pages include the workload
 * in the share token; the server decodes it and runs the same deterministic
 * cost engine to describe the report without storing any user data.
 */

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const META_BLOCK_PATTERN =
  /<!--\s*prudentia:meta:start\s*-->[\s\S]*?<!--\s*prudentia:meta:end\s*-->/

const IMAGE_ALT = 'Prudentia — deterministic LLM cost reports'

const DEFAULT_TITLE = 'Prudentia — LLM cost savings report'
const DEFAULT_DESCRIPTION =
  'Describe your LLM workload in plain English and get a deterministic, list-price savings report across OpenAI, Anthropic, Google, xAI, Mistral, DeepSeek, and Groq models.'

const INVALID_TITLE = 'Invalid report link · Prudentia'
const INVALID_DESCRIPTION =
  'This Prudentia report link is incomplete or corrupted. Build a new deterministic LLM cost report from provider list prices.'

/** Format a USD amount for preview text, rounded to whole dollars. */
export function formatUsd(value) {
  return usdFormatter.format(value)
}

/** Format an ISO pricing date as "December 18, 2026". */
export function formatPricingDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderTags({ title, description, pageUrl, imageUrl, noindex = false }) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : null,
    `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Prudentia" />',
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
  ]

  if (imageUrl) {
    tags.push(
      `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      `<meta property="og:image:alt" content="${escapeHtml(IMAGE_ALT)}" />`,
      `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    )
  }

  tags.push(
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  )

  return tags.filter(Boolean).join('\n    ')
}

function listProviders(lines) {
  const labels = []
  for (const line of lines) {
    const label = line?.currentModel?.providerLabel
    if (typeof label === 'string' && label && !labels.includes(label)) labels.push(label)
  }
  if (labels.length === 0) return ''
  if (labels.length === 1) return labels[0]
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`
  if (labels.length === 3) return `${labels[0]}, ${labels[1]}, and ${labels[2]}`
  return `${labels[0]}, ${labels[1]}, and ${labels.length - 2} more`
}

function describeReport(report) {
  const totals = report.totals
  const parts = []
  const lineWord = totals.totalLines === 1 ? 'workload line' : 'workload lines'

  if (totals.pricedLines > 0) {
    const providers = listProviders(report.lines)
    const savingsPercent =
      totals.monthlySavings >= 0.005 && totals.savingsPercent >= 1
        ? ` (−${Math.round(totals.savingsPercent)}%)`
        : ''
    parts.push(
      `${totals.totalLines} ${lineWord}${providers ? ` across ${providers}` : ''} · ` +
        `${formatUsd(totals.baselineMonthlyCost)}/mo → ` +
        `${formatUsd(totals.optimizedMonthlyCost)}/mo${savingsPercent}.`,
    )

    if (totals.monthlySavings >= 0.005) {
      const topLever = [...report.levers]
        .filter((lever) => lever.saving > 0)
        .sort((a, b) => b.saving - a.saving)[0]
      if (topLever) {
        parts.push(`Biggest lever: ${topLever.label} (−${formatUsd(topLever.saving)}/mo).`)
      }
    }

    if (totals.unpricedLines > 0) {
      parts.push(
        `${totals.unpricedLines} unpriced ${totals.unpricedLines === 1 ? 'line' : 'lines'} excluded.`,
      )
    }
  } else {
    parts.push(
      `${totals.totalLines} ${lineWord} · custom models are excluded from deterministic list pricing.`,
    )
  }

  parts.push(`List prices as of ${formatPricingDate(report.pricingAsOf)}.`)
  return parts.join(' ')
}

/** Preview tags for a shared report with deterministic totals. */
export function buildReportMeta({ report, pageUrl, imageUrl }) {
  const title =
    report.totals.monthlySavings >= 0.005
      ? `Save ${formatUsd(report.totals.monthlySavings)}/mo on LLM costs · Prudentia`
      : 'LLM cost report · Prudentia'

  return renderTags({
    title,
    description: describeReport(report),
    pageUrl,
    imageUrl,
  })
}

/** Preview tags for the landing, optimize, and unshared report pages. */
export function buildDefaultMeta({ pageUrl, imageUrl }) {
  return renderTags({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    pageUrl,
    imageUrl,
  })
}

/** Preview tags for a report route whose share token cannot be decoded. */
export function buildInvalidShareMeta({ pageUrl, imageUrl }) {
  return renderTags({
    title: INVALID_TITLE,
    description: INVALID_DESCRIPTION,
    pageUrl,
    imageUrl,
    noindex: true,
  })
}

/**
 * Replace the placeholder meta block in the built index.html with rendered
 * tags. Returns the HTML unchanged when the marker block is missing.
 */
export function applyMeta(html, tags) {
  if (!META_BLOCK_PATTERN.test(html)) return html
  return html.replace(
    META_BLOCK_PATTERN,
    `<!--prudentia:meta:start-->\n    ${tags}\n    <!--prudentia:meta:end-->`,
  )
}
