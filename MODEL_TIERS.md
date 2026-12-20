# Model tiers and quality floors

Prudentia makes two tiering decisions: each model gets a catalog tier (`flagship`, `mid`, `small`, `specialist`, `legacy`), and each workload line gets a quality floor (`must_stay_frontier`, `good_enough`, `cheapest_that_works`). Catalog, tiers, and prices checked **18 December 2026** (see [PRICING_SOURCES.md](./PRICING_SOURCES.md)).

## Quality tiers per task type

The intake prompt defaults the floor from task type; the user can override it on the review screen.

| Task type (`catalog.mjs`) | Default requirement | Eligible tiers | Source / judgment |
| --- | --- | --- | --- |
| `chat` — Chat assistant | `good_enough` | flagship, mid | Prompt rule in `server/extractHandler.mjs`. Judgment: replies need mid-tier coherence, not frontier prices. |
| `classification_extraction` — Classification / extraction | `cheapest_that_works` | flagship, mid, small | Prompt rule. Judgment: constrained outputs usually work on small models; raise scanned/table extraction to `must_stay_frontier` per customer feedback. |
| `summarisation` — Summarisation | `good_enough` | flagship, mid | Prompt rule. Judgment: user-visible summaries benefit from mid-tier quality. |
| `code_generation` — Code generation | `good_enough` | flagship, mid | Prompt rule. Judgment: mid-tier coding models usually suffice; raise if correctness is critical. |
| `rag_qa` — RAG / Q&A | `good_enough` | flagship, mid | Prompt rule. Judgment: grounded answers need reliable instruction-following. |
| `agentic` — Agentic / multi-step | `must_stay_frontier` | flagship | Prompt rule. Judgment: multi-step errors compound, so default to frontier. |

Floor → eligible tiers: `must_stay_frontier` → flagship; `good_enough` → flagship + mid; `cheapest_that_works` → flagship + mid + small. `specialist` and `legacy` models are never auto-recommended. The current model's tier is always eligible, so a below-floor model can still be compared with same-tier rivals.

## Model tiers by provider

Placement is editorial, based on each provider's model pages, positioning, and relative list price — not a public benchmark. Re-check when models launch or retire.

| Provider | Flagship | Mid | Small | Specialist / legacy | Source |
| --- | --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra, GPT-6.2 Astra | GPT-6.2 Sol, GPT-6.1 Terra | GPT-6 Luna | — | <https://platform.openai.com/docs/models> · <https://platform.openai.com/docs/pricing> |
| Anthropic | Claude Fable 5.2, Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 | Claude Mythos 5.2 (`specialist`) | <https://platform.claude.com/docs/en/about-claude/models/overview> · <https://platform.claude.com/docs/en/about-claude/pricing> |
| Google | Gemini 4 Carbon, Gemini 4 Neon | Gemini 4 Hydrogen, Gemini 3.8 Flash | Gemini 3.5 Flash-Lite | — | <https://ai.google.dev/gemini-api/docs/models> · <https://ai.google.dev/gemini-api/docs/pricing> |
| xAI | Grok 4.7, Grok 4.6 | Grok 4.5, Grok 4.3 | — | Grok 4.20 Reasoning (`specialist`) | <https://docs.x.ai/docs/models> · <https://docs.x.ai/docs/pricing> |
| Mistral | Mistral Large 4 | Mistral 5 Flash | Mistral 5 Nano, Mistral Small 4, Ministral 3 14B | — | <https://docs.mistral.ai/getting-started/models/models_overview/> · <https://docs.mistral.ai/inference/pricing> |
| DeepSeek | DeepSeek V4 Pro | DeepSeek Flash | — | DeepSeek R1, V3.2, V3 (`legacy`, last listed price) | <https://api-docs.deepseek.com/updates> · <https://api-docs.deepseek.com/quick_start/pricing> |
| Groq | GPT-OSS 120B | Llama 3.3 70B, Qwen3.8 27B | GPT-OSS 20B, Llama 3.1 8B | — | <https://console.groq.com/docs/models> |

**Judgment calls:** tiers reflect relative shelf position per provider, not cross-provider benchmark rank. GPT-6.2 Astra stays `flagship` at GPT-6.3 Astra's list rate. Mythos and Grok Reasoning are `specialist` limited/reasoning variants. DeepSeek R1/V3.2/V3 and Groq Llama 3.3 70B/3.1 8B retain last listed prices with report notes. Open-weight hosts are not treated as equivalent to first-party APIs.

## Selection rules

1. Target tiers = quality floor + current model's tier.
2. Pick the cheapest eligible model across all providers. Ties favour current provider → higher tier → catalog order. Keep the current model if nothing is cheaper.
3. Levers apply after selection in order: model downgrade → prompt caching → batch pricing (Groq batch replaces caching).
4. Unpriced `other`/custom models stay visible, are excluded from totals, and get a `pricingNote`.
