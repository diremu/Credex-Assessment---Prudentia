/**
 * Deterministic list-price table used by the cost engine.
 *
 * Every rate is USD per 1,000,000 tokens and comes from the provider's own
 * pricing documentation checked on PRICING_AS_OF (see PRICING_SOURCES.md).
 * The engine never calls a provider or an LLM to calculate a price.
 */

export const PRICING_AS_OF = '2026-12-18'

const OPENAI_SOURCE = 'https://platform.openai.com/docs/pricing'
const ANTHROPIC_SOURCE = 'https://platform.claude.com/docs/en/about-claude/pricing'
const GOOGLE_SOURCE = 'https://ai.google.dev/gemini-api/docs/pricing'
const XAI_SOURCE = 'https://docs.x.ai/docs/pricing'
const MISTRAL_SOURCE = 'https://docs.mistral.ai/inference/pricing'
const DEEPSEEK_SOURCE = 'https://api-docs.deepseek.com/quick_start/pricing'
const GROQ_SOURCE = 'https://console.groq.com/docs/models'

/** Tiers are ordered from highest to lowest quality floor. */
export const TIER_RANK = {
  flagship: 0,
  mid: 1,
  small: 2,
  specialist: 3,
  legacy: 4,
}

/**
 * @typedef {'flagship' | 'mid' | 'small' | 'specialist' | 'legacy'} ModelTier
 *
 * @typedef {Object} ContextPrice
 * @property {number} input
 * @property {number} output
 * @property {number | null} cachedInput
 *
 * @typedef {Object} PricingRate
 * @property {string} provider
 * @property {string} model
 * @property {ModelTier} tier
 * @property {number} input
 * @property {number} output
 * @property {number | null} cachedInput
 * @property {{ threshold: number, inclusive: boolean, input: number, output: number, cachedInput: number | null }} [contextPricing]
 * @property {{ input: number, output: number, cachedInput: number | null }} [offPeak]
 * @property {number | null} [batchMultiplier]
 * @property {boolean} [batchStacksWithCache]
 * @property {string} source
 * @property {string} [note]
 */

/** @type {Record<string, PricingRate>} */
export const PRICING_RATES = {
  // ---------------------------------------------------------------------------
  // OpenAI — Short/Standard rates apply up to and including 272,000 input
  // tokens; above that, Long rates apply to every input and output token.
  // Batch is 50% of standard and stacks with prompt caching.
  // ---------------------------------------------------------------------------
  'openai:gpt-6.3-astra': {
    provider: 'openai',
    model: 'gpt-6.3-astra',
    tier: 'flagship',
    input: 8,
    output: 40,
    cachedInput: 0.4,
    contextPricing: { threshold: 272000, inclusive: false, input: 16, output: 60, cachedInput: 0.8 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: OPENAI_SOURCE,
  },
  'openai:gpt-6.2-sol': {
    provider: 'openai',
    model: 'gpt-6.2-sol',
    tier: 'mid',
    input: 2,
    output: 10,
    cachedInput: 0.1,
    contextPricing: { threshold: 272000, inclusive: false, input: 4, output: 15, cachedInput: 0.2 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: OPENAI_SOURCE,
  },
  'openai:gpt-6.1-terra': {
    provider: 'openai',
    model: 'gpt-6.1-terra',
    tier: 'mid',
    input: 1,
    output: 5,
    cachedInput: 0.05,
    contextPricing: { threshold: 272000, inclusive: false, input: 2, output: 7.5, cachedInput: 0.1 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: OPENAI_SOURCE,
  },
  'openai:gpt-6-luna': {
    provider: 'openai',
    model: 'gpt-6-luna',
    tier: 'small',
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    contextPricing: { threshold: 272000, inclusive: false, input: 0.2, output: 0.75, cachedInput: 0.02 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: OPENAI_SOURCE,
  },
  'openai:gpt-6.2-astra': {
    provider: 'openai',
    model: 'gpt-6.2-astra',
    tier: 'flagship',
    input: 8,
    output: 40,
    cachedInput: 0.4,
    contextPricing: { threshold: 272000, inclusive: false, input: 16, output: 60, cachedInput: 0.8 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: OPENAI_SOURCE,
    note: 'Standard and Batch rates match the published GPT-6.3 Astra rate card.',
  },

  // ---------------------------------------------------------------------------
  // Anthropic — Batch is 50% off input and output and stacks with caching.
  // Claude Haiku 5.5 uses higher prices when a request prompt is over 100,000
  // tokens (including cache reads and writes).
  // ---------------------------------------------------------------------------
  'anthropic:claude-fable-5-2': {
    provider: 'anthropic',
    model: 'claude-fable-5-2',
    tier: 'flagship',
    input: 8,
    output: 40,
    cachedInput: 0.2,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: ANTHROPIC_SOURCE,
  },
  'anthropic:claude-opus-5-5': {
    provider: 'anthropic',
    model: 'claude-opus-5-5',
    tier: 'flagship',
    input: 4,
    output: 20,
    cachedInput: 0.2,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: ANTHROPIC_SOURCE,
  },
  'anthropic:claude-sonnet-5-5': {
    provider: 'anthropic',
    model: 'claude-sonnet-5-5',
    tier: 'mid',
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: ANTHROPIC_SOURCE,
  },
  'anthropic:claude-haiku-5-5': {
    provider: 'anthropic',
    model: 'claude-haiku-5-5',
    tier: 'small',
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    contextPricing: { threshold: 100000, inclusive: false, input: 0.5, output: 2.5, cachedInput: 0.05 },
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: ANTHROPIC_SOURCE,
  },
  'anthropic:claude-mythos-5-2': {
    provider: 'anthropic',
    model: 'claude-mythos-5-2',
    tier: 'specialist',
    input: 8,
    output: 40,
    cachedInput: 0.2,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: ANTHROPIC_SOURCE,
  },

  // ---------------------------------------------------------------------------
  // Google Gemini — Batch is 50% off and stacks with implicit caching.
  // Gemini 3.8 Flash uses its published promotional rates through 2026-12-31;
  // the same table stores the 2027 rate as a note for the next catalog review.
  // ---------------------------------------------------------------------------
  'google:gemini-4-carbon': {
    provider: 'google',
    model: 'gemini-4-carbon',
    tier: 'flagship',
    input: 4,
    output: 20,
    cachedInput: 0.2,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: GOOGLE_SOURCE,
  },
  'google:gemini-4-neon': {
    provider: 'google',
    model: 'gemini-4-neon',
    tier: 'flagship',
    input: 3,
    output: 15,
    cachedInput: 0.15,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: GOOGLE_SOURCE,
  },
  'google:gemini-4-hydrogen': {
    provider: 'google',
    model: 'gemini-4-hydrogen',
    tier: 'mid',
    input: 1.5,
    output: 7.5,
    cachedInput: 0.075,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: GOOGLE_SOURCE,
  },
  'google:gemini-3.8-flash': {
    provider: 'google',
    model: 'gemini-3.8-flash',
    tier: 'mid',
    input: 0.75,
    output: 3.75,
    cachedInput: 0.075,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: GOOGLE_SOURCE,
    note: 'Promotional rates through December 31, 2026; $1.50 input / $7.50 output / $0.15 cached starting January 1, 2027.',
  },
  'google:gemini-3.5-flash-lite': {
    provider: 'google',
    model: 'gemini-3.5-flash-lite',
    tier: 'small',
    input: 0.3,
    output: 2.5,
    cachedInput: 0.03,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: GOOGLE_SOURCE,
  },

  // ---------------------------------------------------------------------------
  // xAI — Base rates apply below 200,000 prompt tokens; at or above 200,000
  // tokens all rates double. Batch is 20% off all token types and stacks with
  // cached input pricing.
  // ---------------------------------------------------------------------------
  'xai:grok-4.7': {
    provider: 'xai',
    model: 'grok-4.7',
    tier: 'flagship',
    input: 2,
    output: 6,
    cachedInput: 0.5,
    contextPricing: { threshold: 200000, inclusive: true, input: 4, output: 12, cachedInput: 1 },
    batchMultiplier: 0.8,
    batchStacksWithCache: true,
    source: XAI_SOURCE,
  },
  'xai:grok-4.6': {
    provider: 'xai',
    model: 'grok-4.6',
    tier: 'flagship',
    input: 2,
    output: 6,
    cachedInput: 0.5,
    contextPricing: { threshold: 200000, inclusive: true, input: 4, output: 12, cachedInput: 1 },
    batchMultiplier: 0.8,
    batchStacksWithCache: true,
    source: XAI_SOURCE,
  },
  'xai:grok-4.5': {
    provider: 'xai',
    model: 'grok-4.5',
    tier: 'mid',
    input: 2,
    output: 6,
    cachedInput: 0.3,
    contextPricing: { threshold: 200000, inclusive: true, input: 4, output: 12, cachedInput: 0.6 },
    batchMultiplier: 0.8,
    batchStacksWithCache: true,
    source: XAI_SOURCE,
  },
  'xai:grok-4.3': {
    provider: 'xai',
    model: 'grok-4.3',
    tier: 'mid',
    input: 1.25,
    output: 2.5,
    cachedInput: 0.2,
    contextPricing: { threshold: 200000, inclusive: true, input: 2.5, output: 5, cachedInput: 0.4 },
    batchMultiplier: 0.8,
    batchStacksWithCache: true,
    source: XAI_SOURCE,
  },
  'xai:grok-4.20-0309-reasoning': {
    provider: 'xai',
    model: 'grok-4.20-0309-reasoning',
    tier: 'specialist',
    input: 1.25,
    output: 2.5,
    cachedInput: 0.2,
    contextPricing: { threshold: 200000, inclusive: true, input: 2.5, output: 5, cachedInput: 0.4 },
    batchMultiplier: 0.8,
    batchStacksWithCache: true,
    source: XAI_SOURCE,
  },

  // ---------------------------------------------------------------------------
  // Mistral — Batch is 50% off. Cached input prices apply to models that
  // support caching; models marked "-" on the pricing page have no cached rate.
  // Priority Tier (1.75x) and regional endpoints (+10%) are opt-in and not
  // assumed.
  // ---------------------------------------------------------------------------
  'mistral:mistral-large-4': {
    provider: 'mistral',
    model: 'mistral-large-4',
    tier: 'flagship',
    input: 0.7,
    output: 2.1,
    cachedInput: 0.07,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: MISTRAL_SOURCE,
  },
  'mistral:mistral-5-flash': {
    provider: 'mistral',
    model: 'mistral-5-flash',
    tier: 'mid',
    input: 0.21,
    output: 0.6,
    cachedInput: 0.025,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: MISTRAL_SOURCE,
  },
  'mistral:mistral-5-nano': {
    provider: 'mistral',
    model: 'mistral-5-nano',
    tier: 'small',
    input: 0.105,
    output: 0.3,
    cachedInput: 0.0125,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: MISTRAL_SOURCE,
  },
  'mistral:mistral-small-2603': {
    provider: 'mistral',
    model: 'mistral-small-2603',
    tier: 'small',
    input: 0.15,
    output: 0.6,
    cachedInput: null,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: MISTRAL_SOURCE,
  },
  'mistral:ministral-14b-2512': {
    provider: 'mistral',
    model: 'ministral-14b-2512',
    tier: 'small',
    input: 0.2,
    output: 0.2,
    cachedInput: null,
    batchMultiplier: 0.5,
    batchStacksWithCache: true,
    source: MISTRAL_SOURCE,
  },

  // ---------------------------------------------------------------------------
  // DeepSeek — Current first-party models are priced at peak list rates
  // (off-peak is 50% lower but depends on UTC time of day and Chinese holidays,
  // which the workload does not specify). Legacy open-weight models use their
  // last published first-party list prices and are not recommended as targets.
  // ---------------------------------------------------------------------------
  'deepseek:deepseek-v4-pro': {
    provider: 'deepseek',
    model: 'deepseek-v4-pro',
    tier: 'flagship',
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    offPeak: { input: 0.66, output: 1.98, cachedInput: 0.022 },
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: DEEPSEEK_SOURCE,
    note: 'Peak rates shown. Off-peak usage is 50% lower (peak: 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri excluding Chinese holidays).',
  },
  'deepseek:deepseek-flash': {
    provider: 'deepseek',
    model: 'deepseek-flash',
    tier: 'mid',
    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,
    offPeak: { input: 0.15, output: 0.6, cachedInput: 0.003 },
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: DEEPSEEK_SOURCE,
    note: 'Peak rates shown. Off-peak usage is 50% lower (peak: 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri excluding Chinese holidays).',
  },
  'deepseek:deepseek-r1': {
    provider: 'deepseek',
    model: 'deepseek-r1',
    tier: 'legacy',
    input: 0.55,
    output: 2.19,
    cachedInput: 0.14,
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: 'Last published DeepSeek API list price (legacy open-weight model, Dec 2026)',
    note: 'Retired from the DeepSeek API pricing page; shown at its last published first-party list price.',
  },
  'deepseek:deepseek-v3-2': {
    provider: 'deepseek',
    model: 'deepseek-v3-2',
    tier: 'legacy',
    input: 0.28,
    output: 0.42,
    cachedInput: 0.028,
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: 'Last published DeepSeek API list price (legacy open-weight model, Dec 2026)',
    note: 'Retired from the DeepSeek API pricing page; shown at its last published first-party list price.',
  },
  'deepseek:deepseek-v3': {
    provider: 'deepseek',
    model: 'deepseek-v3',
    tier: 'legacy',
    input: 0.27,
    output: 1.1,
    cachedInput: 0.07,
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: 'Last published DeepSeek API list price (legacy open-weight model, Dec 2026)',
    note: 'Retired from the DeepSeek API pricing page; shown at its last published first-party list price.',
  },

  // ---------------------------------------------------------------------------
  // Groq — Batch is 50% off but does NOT stack with prompt caching: batch
  // tokens are billed at the batch rate regardless of cache status. Caching is
  // available only on the GPT-OSS models (50% off cached input). Llama prices
  // are the last publicly listed rates; Groq's current docs list those models
  // as enterprise/contact-sales.
  // ---------------------------------------------------------------------------
  'groq:openai/gpt-oss-120b': {
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
    tier: 'flagship',
    input: 0.33,
    output: 0.71,
    cachedInput: 0.165,
    batchMultiplier: 0.5,
    batchStacksWithCache: false,
    source: GROQ_SOURCE,
  },
  'groq:openai/gpt-oss-20b': {
    provider: 'groq',
    model: 'openai/gpt-oss-20b',
    tier: 'small',
    input: 0.17,
    output: 0.36,
    cachedInput: 0.085,
    batchMultiplier: 0.5,
    batchStacksWithCache: false,
    source: GROQ_SOURCE,
  },
  'groq:qwen/qwen3.8-27b': {
    provider: 'groq',
    model: 'qwen/qwen3.8-27b',
    tier: 'mid',
    input: 0.8,
    output: 4,
    cachedInput: null,
    batchMultiplier: null,
    batchStacksWithCache: false,
    source: GROQ_SOURCE,
  },
  'groq:llama-3.3-70b-versatile': {
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    tier: 'mid',
    input: 0.59,
    output: 0.79,
    cachedInput: null,
    batchMultiplier: 0.5,
    batchStacksWithCache: false,
    source: 'Last publicly listed Groq price (Dec 2026)',
    note: "Groq's current models page lists this model as Enterprise / Contact Sales; shown at its last publicly listed rate.",
  },
  'groq:llama-3.1-8b-instant': {
    provider: 'groq',
    model: 'llama-3.1-8b-instant',
    tier: 'small',
    input: 0.05,
    output: 0.08,
    cachedInput: null,
    batchMultiplier: 0.5,
    batchStacksWithCache: false,
    source: 'Last publicly listed Groq price (Dec 2026)',
    note: "Groq's current models page lists this model as Enterprise / Contact Sales; shown at its last publicly listed rate.",
  },
}

/** @param {string} provider @param {string} model */
export function getPricingRate(provider, model) {
  return PRICING_RATES[`${provider}:${model}`] ?? null
}

/**
 * Resolve the rate card for a request's prompt size.
 * @param {PricingRate} rate
 * @param {number} inputTokens
 * @returns {ContextPrice}
 */
export function getContextRates(rate, inputTokens) {
  const context = rate.contextPricing
  if (context) {
    const inLongContext = context.inclusive
      ? inputTokens >= context.threshold
      : inputTokens > context.threshold
    if (inLongContext) {
      return { input: context.input, output: context.output, cachedInput: context.cachedInput }
    }
  }
  return { input: rate.input, output: rate.output, cachedInput: rate.cachedInput }
}
