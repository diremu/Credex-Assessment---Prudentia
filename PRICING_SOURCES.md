# Pricing sources

Prudentia's cost engine is deterministic. Rates live in
[`prudentia/server/pricing.mjs`](./prudentia/server/pricing.mjs) and are checked into the
repo; the app never asks an LLM or a provider API to calculate a price. All prices are
USD list rates per 1,000,000 tokens, checked on **18 December 2026**.

The catalog in [`prudentia/server/catalog.mjs`](./prudentia/server/catalog.mjs) is the
only list of selectable models. `PRICING_RATES` must have an entry for every catalog model
(or the report marks that line as unpriced and excludes it from totals).

## Provider sources

| Provider | Pricing source | Rules modelled |
| --- | --- | --- |
| OpenAI | <https://platform.openai.com/docs/pricing> | Standard input, cached input, output. Short rates up to and including 272,000 input tokens; long rates apply to all tokens above 272,000. Batch is 50% of standard and stacks with prompt caching. |
| Anthropic | <https://platform.claude.com/docs/en/about-claude/pricing> | Base input, cached-input hit, output. Haiku 5.5 uses higher rates over 100,000 input tokens (including cache reads/writes). Batch is 50% off input and output and stacks with prompt caching. Cache-write premiums and data-residency multipliers are excluded because the workload form only models reused-prefix reads. |
| Google Gemini | <https://ai.google.dev/gemini-api/docs/pricing> | Standard input, implicit cached input, output. Batch is 50% and stacks with implicit caching. Gemini 3.8 Flash uses its promotional rates through 31 December 2026 (the 2027 rates are noted in code for the next review). Cache storage fees are excluded. |
| xAI (Grok) | <https://docs.x.ai/docs/pricing> (<https://docs.x.ai/docs/pricing.md>) | Standard input, cached input, output. Requests at or above 200,000 prompt tokens use long-context rates for all tokens. Batch is 20% off all token types and stacks with cached input rates. Priority/regional/fast premiums are excluded. |
| Mistral | <https://docs.mistral.ai/inference/pricing> and <https://docs.mistral.ai/models> | Standard input, cached input (where offered), output. Batch is 50% and stacks with caching. Models without a published cached-input rate get no caching saving. Priority Tier (1.75x) and regional inference (+10%) are opt-in and excluded. |
| DeepSeek | <https://api-docs.deepseek.com/quick_start/pricing> | Peak input/cache-miss, cache-hit, and output rates. Off-peak rates are 50% lower; peak hours are 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri, excluding Chinese holidays. Batch pricing is not offered. |
| Groq | <https://console.groq.com/docs/models>, <https://console.groq.com/docs/prompt-caching>, <https://console.groq.com/docs/batch> | Standard input, cached input (GPT-OSS models only), output. Batch is 50% off for GPT-OSS 20B/120B, Llama 3.3 70B, and Llama 3.1 8B, and does **not** stack with prompt caching: eligible batch tokens are billed at the batch rate regardless of cache status. Qwen3.8 27B has no batch or cache discount. |

## Documented exceptions

These models are still selectable in the catalog but need a non-current or third-party
rate, so the API returns a `pricingNote` explaining the assumption:

- **DeepSeek R1, V3.2, V3** — open-weight legacy models no longer listed on DeepSeek's
  current API pricing page. Priced at their last published DeepSeek API list rates and
  labelled as legacy in the catalog.
- **Groq Llama 3.3 70B Versatile, Llama 3.1 8B Instant** — Groq's current models page
  lists both as Enterprise / Contact Sales. Priced at their last publicly listed Groq
  rates ($0.59/$0.79 and $0.05/$0.08 per 1M input/output tokens).
- **Gemini 3.8 Flash** — promotional pricing is valid through 31 December 2026; update
  the table when the 2027 rates take effect.
- **DeepSeek current models** — reports use peak rates because the workload form does not
  capture request time of day. The note on each DeepSeek rate states the peak window and
  that off-peak usage is half price.

## Lever order in the report

`POST /api/report` and `buildReport` in
[`prudentia/server/costEngine.mjs`](./prudentia/server/costEngine.mjs) apply levers in a
fixed order so savings never double count:

1. **Model downgrade** — pick the cheapest model that clears the line's quality floor
   (same-provider options first), then compute the baseline-to-recommended delta.
2. **Prompt caching** — apply the recommended model's cached-input rate to
   `repeatedPrefixShare` of input tokens.
3. **Batch pricing** — apply the provider's batch multiplier to `batchEligibleShare` of
   requests, using the provider's stacking rule (Groq replaces the cache discount; other
   supported providers stack on top).

Lines using **Other (not listed)** or unknown model IDs have no deterministic rate. They
display a warning and are excluded from reported totals.
