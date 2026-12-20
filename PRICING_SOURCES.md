# Pricing sources

Prudentia's cost engine is deterministic. Rates live in
[`prudentia/server/pricing.mjs`](./prudentia/server/pricing.mjs) and are checked
into the repo; the app never asks an LLM or a provider API to calculate a price.
All prices are USD list rates per 1,000,000 tokens, **checked 2026-12-18**.
Every line below states the model, tier, input/output/cached-input read rates,
any context or batch rule, the official source URL, and the check date.

## Official pricing pages

| Provider | Official pricing page |
| --- | --- |
| OpenAI | <https://platform.openai.com/docs/pricing> |
| Anthropic | <https://platform.claude.com/docs/en/about-claude/pricing> |
| Google Gemini | <https://ai.google.dev/gemini-api/docs/pricing> |
| xAI (Grok) | <https://docs.x.ai/docs/pricing> · <https://docs.x.ai/docs/pricing.md> |
| Mistral | <https://docs.mistral.ai/inference/pricing> · <https://docs.mistral.ai/models> |
| DeepSeek | <https://api-docs.deepseek.com/quick_start/pricing> |
| Groq | <https://console.groq.com/docs/models> · <https://console.groq.com/docs/prompt-caching> · <https://console.groq.com/docs/batch> |

## Prices by model

### OpenAI

- `openai:gpt-6.3-astra` — flagship — in $8 / out $40 / cached read $0.4; > 272,000 input: in $16 / out $60 / cached read $0.8; batch ×0.5 stacks on cache — <https://platform.openai.com/docs/pricing> — checked 2026-12-18
- `openai:gpt-6.2-sol` — mid — in $2 / out $10 / cached read $0.1; > 272,000 input: in $4 / out $15 / cached read $0.2; batch ×0.5 stacks on cache — <https://platform.openai.com/docs/pricing> — checked 2026-12-18
- `openai:gpt-6.1-terra` — mid — in $1 / out $5 / cached read $0.05; > 272,000 input: in $2 / out $7.5 / cached read $0.1; batch ×0.5 stacks on cache — <https://platform.openai.com/docs/pricing> — checked 2026-12-18
- `openai:gpt-6-luna` — small — in $0.1 / out $0.5 / cached read $0.01; > 272,000 input: in $0.2 / out $0.75 / cached read $0.02; batch ×0.5 stacks on cache — <https://platform.openai.com/docs/pricing> — checked 2026-12-18
- `openai:gpt-6.2-astra` — flagship — in $8 / out $40 / cached read $0.4; > 272,000 input: in $16 / out $60 / cached read $0.8; batch ×0.5 stacks on cache; standard and batch rates match the published GPT-6.3 Astra rate card — <https://platform.openai.com/docs/pricing> — checked 2026-12-18

### Anthropic

- `anthropic:claude-fable-5-2` — flagship — in $8 / out $40 / cached read $0.2; batch ×0.5 stacks on cache — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-18
- `anthropic:claude-opus-5-5` — flagship — in $4 / out $20 / cached read $0.2; batch ×0.5 stacks on cache — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-18
- `anthropic:claude-sonnet-5-5` — mid — in $2 / out $10 / cached read $0.1; batch ×0.5 stacks on cache — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-18
- `anthropic:claude-haiku-5-5` — small — in $0.1 / out $0.5 / cached read $0.01; > 100,000 input: in $0.5 / out $2.5 / cached read $0.05; batch ×0.5 stacks on cache — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-18
- `anthropic:claude-mythos-5-2` — specialist — in $8 / out $40 / cached read $0.2; batch ×0.5 stacks on cache — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-18

### Google Gemini

- `google:gemini-4-carbon` — flagship — in $4 / out $20 / cached read $0.2; batch ×0.5 stacks on implicit cache — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18
- `google:gemini-4-neon` — flagship — in $3 / out $15 / cached read $0.15; batch ×0.5 stacks on implicit cache — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18
- `google:gemini-4-hydrogen` — mid — in $1.5 / out $7.5 / cached read $0.075; batch ×0.5 stacks on implicit cache — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18
- `google:gemini-3.8-flash` — mid — in $0.75 / out $3.75 / cached read $0.075; batch ×0.5 stacks on implicit cache; promotional rates through 2026-12-31, then $1.50 input / $7.50 output / $0.15 cached — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18
- `google:gemini-3.5-flash-lite` — small — in $0.3 / out $2.5 / cached read $0.03; batch ×0.5 stacks on implicit cache — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18

### xAI (Grok)

- `xai:grok-4.7` — flagship — in $2 / out $6 / cached read $0.5; >= 200,000 input: in $4 / out $12 / cached read $1; batch ×0.8 stacks on cache — <https://docs.x.ai/docs/pricing> — checked 2026-12-18
- `xai:grok-4.6` — flagship — in $2 / out $6 / cached read $0.5; >= 200,000 input: in $4 / out $12 / cached read $1; batch ×0.8 stacks on cache — <https://docs.x.ai/docs/pricing> — checked 2026-12-18
- `xai:grok-4.5` — mid — in $2 / out $6 / cached read $0.3; >= 200,000 input: in $4 / out $12 / cached read $0.6; batch ×0.8 stacks on cache — <https://docs.x.ai/docs/pricing> — checked 2026-12-18
- `xai:grok-4.3` — mid — in $1.25 / out $2.5 / cached read $0.2; >= 200,000 input: in $2.5 / out $5 / cached read $0.4; batch ×0.8 stacks on cache — <https://docs.x.ai/docs/pricing> — checked 2026-12-18
- `xai:grok-4.20-0309-reasoning` — specialist — in $1.25 / out $2.5 / cached read $0.2; >= 200,000 input: in $2.5 / out $5 / cached read $0.4; batch ×0.8 stacks on cache — <https://docs.x.ai/docs/pricing> — checked 2026-12-18

### Mistral

- `mistral:mistral-large-4` — flagship — in $0.7 / out $2.1 / cached read $0.07; batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18
- `mistral:mistral-5-flash` — mid — in $0.21 / out $0.6 / cached read $0.025; batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18
- `mistral:mistral-5-nano` — small — in $0.105 / out $0.3 / cached read $0.0125; batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18
- `mistral:mistral-small-2603` — small — in $0.15 / out $0.6 / cached read n/a (no published cached-input rate); batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18
- `mistral:ministral-14b-2512` — small — in $0.2 / out $0.2 / cached read n/a (no published cached-input rate); batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18

### DeepSeek

- `deepseek:deepseek-v4-pro` — flagship — in $1.32 / out $3.96 / cache-hit read $0.044; off-peak $0.66 / $1.98 / $0.022; no batch — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18 (peak rates shown; off-peak is 50% lower; peak 01:00–04:00 and 06:00–10:00 UTC Mon–Fri excluding Chinese holidays)
- `deepseek:deepseek-flash` — mid — in $0.3 / out $1.2 / cache-hit read $0.006; off-peak $0.15 / $0.6 / $0.003; no batch — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18 (peak rates shown; off-peak is 50% lower; same peak windows)
- `deepseek:deepseek-r1` — legacy — in $0.55 / out $2.19 / cache-hit read $0.14; no batch; last published DeepSeek API list price, retired from the current pricing page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18
- `deepseek:deepseek-v3-2` — legacy — in $0.28 / out $0.42 / cache-hit read $0.028; no batch; last published DeepSeek API list price, retired from the current pricing page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18
- `deepseek:deepseek-v3` — legacy — in $0.27 / out $1.1 / cache-hit read $0.07; no batch; last published DeepSeek API list price, retired from the current pricing page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18

### Groq

- `groq:openai/gpt-oss-120b` — flagship — in $0.33 / out $0.71 / cached read $0.165; batch ×0.5 replaces cache (no stacking) — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:openai/gpt-oss-20b` — small — in $0.17 / out $0.36 / cached read $0.085; batch ×0.5 replaces cache (no stacking) — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:qwen/qwen3.8-27b` — mid — in $0.8 / out $4 / cached read n/a; no batch — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:llama-3.3-70b-versatile` — mid — in $0.59 / out $0.79 / cached read n/a; batch ×0.5 replaces cache; last publicly listed Groq rate (current models page lists it as Enterprise / Contact Sales) — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:llama-3.1-8b-instant` — small — in $0.05 / out $0.08 / cached read n/a; batch ×0.5 replaces cache; last publicly listed Groq rate (current models page lists it as Enterprise / Contact Sales) — <https://console.groq.com/docs/models> — checked 2026-12-18

## Caching write vs read pricing

- **Anthropic:** cache writes cost **1.25× base input** for 5-minute cache and **2× base input** for 1-hour cache; cache re-reads cost the cached-input rate above (e.g. Sonnet 5.5: $0.10, Haiku 5.5: $0.01). For Haiku 5.5 above 100,000 input tokens, the cached rates ($0.05 read) and cache-write multipliers apply to the long-context base. The engine models **cached-prefix reads only** because the workload form captures the share of input reused each request; cache-write premiums and data-residency multipliers are excluded.
- **OpenAI:** cached input reads are billed at the cached-input rate above (e.g. GPT-6.3 Astra $0.40); there is no separate cache-write fee. Long-context thresholds apply to cached read rates too. Batch stacks on cached input (50% of the cached rate inside cache-hit tokens).
- **Google Gemini:** implicit caching bills cache reads at the cached-input rate above; there is no separate write fee. Batch stacks with implicit caching.
- **xAI:** cached input reads use the cached-input rate (long-context rates apply at ≥200,000 input tokens); no separate write fee is published. Batch is 20% off all token types and stacks with cached input.
- **Mistral:** cached-input read rates are published for Large 4, 5 Flash, and 5 Nano; no separate write fee is modelled. Models with `n/a` cached read (Small 2603, Ministral 14B) get no caching saving. Batch stacks on cache.
- **DeepSeek:** cache-hit input reads use the cache-hit rate; cache-miss input uses the standard input rate (no separate write premium). Off-peak rates are 50% lower; batch is not offered.
- **Groq:** prompt caching applies to GPT-OSS 120B/20B only, billed at the cached read rate; no separate write fee. Eligible batch jobs (GPT-OSS 120B/20B, Llama 3.3 70B, Llama 3.1 8B) are billed at ×0.5 and **do not stack** with caching: eligible batch tokens use the batch rate regardless of cache status. Qwen3.8 27B has no cache or batch discount.

## Batch and context rules modelled

- **Context cliffs:** OpenAI applies long-context rates when input **> 272,000** tokens; Anthropic Haiku 5.5 when **> 100,000**; xAI when **>= 200,000**. Long-context pricing applies to **all tokens** in the request, not just the excess.
- **Batch:** 50% of standard for OpenAI, Anthropic, Google, Mistral, and eligible Groq models; 20% for xAI; not available for DeepSeek, Groq Qwen3.8 27B, or Groq legacy/chat-only cases noted above.
- **Excluded opt-ins:** Anthropic batch/cache exceptions are not stacked beyond the 50% batch and cache-read rules; xAI priority/regional/fast premiums; Mistral Priority Tier (1.75×) and regional inference (+10%); Google cache storage fees; and all taxes/negotiated discounts.

## Documented exceptions

- **DeepSeek R1, V3.2, V3** — legacy open-weight models no longer listed on DeepSeek's current API pricing page. Priced at their last published first-party list rates and labelled `legacy` in the catalog (the report shows a `pricingNote`).
- **Groq Llama 3.3 70B Versatile, Llama 3.1 8B Instant** — Groq's current models page lists both as Enterprise / Contact Sales. Priced at their last publicly listed rates and flagged in the report note.
- **Gemini 3.8 Flash** — promotional pricing is valid through 2026-12-31; update the table when the 2027 rates take effect.

## Lever order in the report

`POST /api/report` and `buildReport` in
[`prudentia/server/costEngine.mjs`](./prudentia/server/costEngine.mjs) apply levers in a
fixed order so savings never double count:

1. **Model downgrade** — pick the cheapest model across all providers that clears
   the line's quality floor (same provider is only a tie-breaker), then compute
   the baseline-to-recommended delta.
2. **Prompt caching** — apply the recommended model's cached-input read rate to
   `repeatedPrefixShare` of input tokens on the post-downgrade cost.
3. **Batch pricing** — apply the provider's batch multiplier to `batchEligibleShare`
   of requests, using the provider's stacking rule (Groq replaces the cache
   discount; other supported providers stack on top).

Lines using **Other (not listed)** or unknown model IDs have no deterministic rate.
They display a warning and are excluded from reported totals.

## Re-checking prices

1. Open each official pricing page above and compare standard input, cached read,
   output, context cliff, and batch fields against `prudentia/server/pricing.mjs`.
2. Update `PRICING_AS_OF` and the checked date here when any rate changes.
3. Run `npm run test` from `prudentia/` — the pricing-table integrity test fails
   if a catalog model has no rate or a rate is orphaned.
