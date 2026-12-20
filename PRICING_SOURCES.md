# Pricing sources

Rates live in [`prudentia/server/pricing.mjs`](./prudentia/server/pricing.mjs); the app never asks an LLM or provider API for prices. All rates are USD list prices per 1,000,000 tokens, **checked 2026-12-18**.

## Official pricing pages

| Provider | Page |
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
- `openai:gpt-6.2-astra` — flagship — in $8 / out $40 / cached read $0.4; > 272,000 input: in $16 / out $60 / cached read $0.8; batch ×0.5 stacks on cache; standard and batch rates match GPT-6.3 Astra — <https://platform.openai.com/docs/pricing> — checked 2026-12-18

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
- `google:gemini-3.8-flash` — mid — in $0.75 / out $3.75 / cached read $0.075; promotional through 2026-12-31, then $1.50 / $7.50 / $0.15; batch ×0.5 stacks on implicit cache — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-18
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
- `mistral:mistral-small-2603` — small — in $0.15 / out $0.6 / cached read n/a (not published); batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18
- `mistral:ministral-14b-2512` — small — in $0.2 / out $0.2 / cached read n/a (not published); batch ×0.5 stacks on cache — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-18

### DeepSeek

- `deepseek:deepseek-v4-pro` — flagship — in $1.32 / out $3.96 / cache-hit read $0.044; off-peak $0.66 / $1.98 / $0.022; no batch — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18 (peak rates shown; off-peak 50% lower, 01:00–04:00 and 06:00–10:00 UTC Mon–Fri excl. Chinese holidays)
- `deepseek:deepseek-flash` — mid — in $0.3 / out $1.2 / cache-hit read $0.006; off-peak $0.15 / $0.6 / $0.003; no batch — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18 (peak rates shown; off-peak 50% lower, same windows)
- `deepseek:deepseek-r1` — legacy — in $0.55 / out $2.19 / cache-hit read $0.14; no batch; last published rate, retired from current page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18
- `deepseek:deepseek-v3-2` — legacy — in $0.28 / out $0.42 / cache-hit read $0.028; no batch; last published rate, retired from current page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18
- `deepseek:deepseek-v3` — legacy — in $0.27 / out $1.1 / cache-hit read $0.07; no batch; last published rate, retired from current page — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-18

### Groq

- `groq:openai/gpt-oss-120b` — flagship — in $0.33 / out $0.71 / cached read $0.165; batch ×0.5 replaces cache — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:openai/gpt-oss-20b` — small — in $0.17 / out $0.36 / cached read $0.085; batch ×0.5 replaces cache — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:qwen/qwen3.8-27b` — mid — in $0.8 / out $4 / cached read n/a; no batch — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:llama-3.3-70b-versatile` — mid — in $0.59 / out $0.79 / cached read n/a; batch ×0.5 replaces cache; last public rate (now Enterprise / Contact Sales) — <https://console.groq.com/docs/models> — checked 2026-12-18
- `groq:llama-3.1-8b-instant` — small — in $0.05 / out $0.08 / cached read n/a; batch ×0.5 replaces cache; last public rate (now Enterprise / Contact Sales) — <https://console.groq.com/docs/models> — checked 2026-12-18

## Caching write vs read pricing

| Provider | Cache write | Cache read | Stacking / notes |
| --- | --- | --- | --- |
| Anthropic | **1.25× input** (5-min) or **2× input** (1-hour) | `cachedInput` rate above (e.g. Sonnet 5.5 $0.10, Haiku 5.5 $0.01) | Engine models cached-prefix reads only; excludes write premiums. Haiku >100k uses long-context base. |
| OpenAI | No separate fee | `cachedInput` rate above (e.g. GPT-6.3 Astra $0.40) | Long-context thresholds apply to cached reads too; batch stacks at 50% of cached rate. |
| Google Gemini | No separate fee (implicit cache) | `cachedInput` rate above | Batch stacks with implicit caching. |
| xAI | Not published | `cachedInput` rate above; long-context rates at ≥200k input | Batch is 20% off all token types and stacks with cached input. |
| Mistral | Not modelled | Published for Large 4, 5 Flash, 5 Nano; `n/a` models get no caching saving | Batch stacks on cache. |
| DeepSeek | No separate write premium (cache-miss pays input rate) | Cache-hit rate above | Off-peak is 50% lower; no batch. |
| Groq | No separate fee (GPT-OSS 120B/20B only) | Cached rate above | Eligible batch (GPT-OSS 120B/20B, Llama 3.3 70B, Llama 3.1 8B) is ×0.5 and **does not stack** with caching; Qwen3.8 27B has neither. |

## Context and batch rules

- **Context cliffs:** OpenAI when input **> 272,000** tokens; Anthropic Haiku 5.5 when **> 100,000**; xAI when **>= 200,000**. Long-context pricing applies to all tokens in the request.
- **Batch:** ×0.5 for OpenAI, Anthropic, Google, Mistral, eligible Groq; ×0.8 for xAI; none for DeepSeek or Groq Qwen3.8 27B.
- **Excluded:** Anthropic extra batch/cache stacking, xAI priority/regional/fast premiums, Mistral Priority (1.75×) and regional (+10%), Google cache storage fees, taxes, negotiated discounts.

## Exceptions

- DeepSeek R1/V3.2/V3 are retired from the current pricing page; priced at last published first-party list rates and labelled `legacy` with a report note.
- Groq Llama 3.3 70B / 3.1 8B are now Enterprise / Contact Sales; last public rates retained with a report note.
- Gemini 3.8 Flash promotional rates expire 2026-12-31; update the 2027 rates.

## Lever order

`buildReport` in [`prudentia/server/costEngine.mjs`](./prudentia/server/costEngine.mjs) applies levers in fixed order so savings never double count:

1. **Model downgrade** — cheapest across all providers that clears the floor (same provider is a tie-breaker).
2. **Prompt caching** — recommended model's cached read rate on `repeatedPrefixShare` of input, post-downgrade.
3. **Batch pricing** — provider batch multiplier on `batchEligibleShare`, respecting stacking (Groq replaces cache).

`Other (not listed)` / unknown models have no deterministic rate; they show a warning and are excluded from totals.

## Re-checking prices

Compare each official page above against `prudentia/server/pricing.mjs`, update `PRICING_AS_OF` and the checked date here, then run `npm run test` from `prudentia/` (fails on missing or orphaned rates).
