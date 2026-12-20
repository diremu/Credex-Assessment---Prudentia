# Model tiers and quality floors

Prudentia uses two tiering decisions:

1. **A model's quality tier** (`flagship`, `mid`, `small`, `specialist`, `legacy`) —
   which shelf a model sits on in the catalog.
2. **A workload's quality floor** (`must_stay_frontier`, `good_enough`,
   `cheapest_that_works`) — the lowest tier the optimizer may recommend for that line.

Model list, tiers, and prices were checked on **18 December 2026** (see
[PRICING_SOURCES.md](./PRICING_SOURCES.md)). The catalog includes up to five current
models per provider plus an **Other (not listed)** fallback for outdated or
unlisted models.

## Quality tiers per task type

The intake prompt defaults a line's quality requirement from its task type. The
user can always override the dropdown on the review screen.

| Task type (`catalog.mjs` id) | Default quality requirement | Eligible target tiers | Source for this placement | Judgment used |
| --- | --- | --- | --- | --- |
| `chat` — Chat assistant | `good_enough` | flagship, mid | Prompt rule in `server/extractHandler.mjs`; task label in `server/catalog.mjs` | Product judgment: user-facing replies need mid-tier coherence, not frontier pricing by default. |
| `classification_extraction` — Classification / extraction | `cheapest_that_works` | flagship, mid, small | Prompt rule in `server/extractHandler.mjs` | Product judgment: short, constrained outputs usually clear the bar on small models. Exception: table/scanned-document extraction (from customer conversations) should be raised to `must_stay_frontier`. |
| `summarisation` — Summarisation | `good_enough` | flagship, mid | Prompt rule in `server/extractHandler.mjs` | Product judgment: summaries are user-visible and benefit from mid-tier quality; small models are opt-in only via `cheapest_that_works`. |
| `code_generation` — Code generation | `good_enough` | flagship, mid | Prompt rule in `server/extractHandler.mjs`; model-source list below | Product judgment: mid-tier coding models are usually adequate; frontier is recommended when the user says correctness or quality is critical. |
| `rag_qa` — RAG / Q&A | `good_enough` | flagship, mid | Prompt rule in `server/extractHandler.mjs` | Product judgment: grounded answers still need reliable instruction-following; quality should be validated on an eval set before lowering. |
| `agentic` — Agentic / multi-step | `must_stay_frontier` | flagship | Prompt rule in `server/extractHandler.mjs` | Product judgment: multi-step failures compound, so the default stays on flagship until the user explicitly lowers it. |

### What each floor means in the cost engine

| Quality requirement id | Label | Eligible tiers (before the current-model rule) |
| --- | --- | --- |
| `must_stay_frontier` | Must stay frontier | `flagship` |
| `good_enough` | Good enough is fine | `flagship`, `mid` |
| `cheapest_that_works` | Cheapest that works | `flagship`, `mid`, `small` |

`specialist` and `legacy` models are never silently introduced as cheaper
alternatives; they remain selectable as the current model. If a line already
uses a model below its requested floor, the current model's tier is also added to
the candidate set so it can be compared with same-tier rivals (for example,
Haiku 5.5 on `good_enough` can compare against other small models).

## Model tiers by provider

Tier placement is **editorial judgment**, based on each provider's model
overview/positioning and relative list price — not on a published public
benchmark. Sources are the official model pages; re-check placements when a
provider launches or retires a model.

| Provider | Flagship | Mid-tier | Small / cost-efficient | Specialist or legacy | Source for placement |
| --- | --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra (`gpt-6.3-astra`), GPT-6.2 Astra (`gpt-6.2-astra`) | GPT-6.2 Sol (`gpt-6.2-sol`), GPT-6.1 Terra (`gpt-6.1-terra`) | GPT-6 Luna (`gpt-6-luna`) | — | <https://platform.openai.com/docs/models> · <https://platform.openai.com/docs/pricing> |
| Anthropic | Claude Fable 5.2 (`claude-fable-5-2`), Claude Opus 5.5 (`claude-opus-5-5`) | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | Claude Haiku 5.5 (`claude-haiku-5-5`) | Claude Mythos 5.2 (`claude-mythos-5-2`, limited availability) | <https://platform.claude.com/docs/en/about-claude/models/overview> · <https://platform.claude.com/docs/en/about-claude/pricing> |
| Google (Gemini) | Gemini 4 Carbon (`gemini-4-carbon`), Gemini 4 Neon (`gemini-4-neon`) | Gemini 4 Hydrogen (`gemini-4-hydrogen`), Gemini 3.8 Flash (`gemini-3.8-flash`) | Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | — | <https://ai.google.dev/gemini-api/docs/models> · <https://ai.google.dev/gemini-api/docs/pricing> |
| xAI (Grok) | Grok 4.7 (`grok-4.7`), Grok 4.6 (`grok-4.6`) | Grok 4.5 (`grok-4.5`), Grok 4.3 (`grok-4.3`) | — | Grok 4.20 Reasoning (`grok-4.20-0309-reasoning`) | <https://docs.x.ai/docs/models> · <https://docs.x.ai/docs/pricing> |
| Mistral | Mistral Large 4 (`mistral-large-4`) | Mistral 5 Flash (`mistral-5-flash`) | Mistral 5 Nano (`mistral-5-nano`), Mistral Small 4 (`mistral-small-2603`), Ministral 3 14B (`ministral-14b-2512`) | — | <https://docs.mistral.ai/getting-started/models/models_overview/> · <https://docs.mistral.ai/inference/pricing> |
| DeepSeek | DeepSeek V4 Pro (`deepseek-v4-pro`) | DeepSeek V4.1 Flash (`deepseek-flash`) | — | DeepSeek R1 (`deepseek-r1`), DeepSeek V3.2 (`deepseek-v3-2`), DeepSeek V3 (`deepseek-v3`, last published prices) | <https://api-docs.deepseek.com/updates> · <https://api-docs.deepseek.com/quick_start/pricing> |
| Groq (open-weight hosts) | GPT-OSS 120B (`openai/gpt-oss-120b`) | Llama 3.3 70B (`llama-3.3-70b-versatile`), Qwen3.8 27B (`qwen/qwen3.8-27b`) | GPT-OSS 20B (`openai/gpt-oss-20b`), Llama 3.1 8B (`llama-3.1-8b-instant`) | — | <https://console.groq.com/docs/models> |

### Judgment calls called out

- **Flagship vs mid vs small is relative to each provider.** A provider's cheapest
  current model can be `small` even when it is stronger than another provider's
  mid-tier; tiers express shelf position, not cross-provider benchmark rank.
- **GPT-6.2 Astra** is kept as `flagship` at the same list rate as GPT-6.3 Astra;
  the report notes that standard/batch rates match the published GPT-6.3 Astra card.
- **Claude Mythos 5.2** and **Grok 4.20 Reasoning** are labelled `specialist`
  because they are limited-availability/reasoning variants rather than general
  default models; keeping them out of target tiers avoids recommending a
  specialty model as a generic downgrade.
- **DeepSeek R1/V3.2/V3** are `legacy`: retired from DeepSeek's current pricing
  page, kept at last published list prices for comparisons against existing usage.
- **Groq Llama 3.3 70B / Llama 3.1 8B** are listed by Groq as Enterprise /
  Contact Sales; they retain their last public list rates and carry a report note.
- **Open-weight hosts are not equivalent.** Groq's serving speed and DeepSeek's
  self-host option change real cost/quality; tiers reflect first-party/listed
  API positioning only.

## Selection rules (implemented in the cost engine)

1. **Quality floor.** Target tiers come from the line's quality requirement
   (table above). The current model's tier is always added, so a line already
   below the floor can still be compared with same-tier rivals. The engine never
   recommends a model outside the resulting tier set.
2. **Cheapest across providers.** Pick the cheapest eligible model regardless of
   provider, so migration convenience never hides a cheaper model on the same
   floor. Cost ties favour the current provider, then the higher quality tier,
   then the earlier catalog entry. If nothing is cheaper than the current model,
   the current model is kept.
3. **Batch and caching are independent of tier.** They stack with a model swap,
   which is why the optimizer evaluates levers in a fixed order without double
   counting. Groq batch replaces caching instead of stacking.
4. **Unpriced models stay visible.** `other` / custom model names are excluded
   from dollar totals and flagged with a `pricingNote`; they are never silently
   mapped to a catalog model.

## Sources

- Model and task identifiers: `prudentia/server/catalog.mjs`
- Intake prompt rules: `prudentia/server/extractHandler.mjs` (`buildPrompt`)
- Tier assignment and prices: `prudentia/server/pricing.mjs`
- Pricing URLs and checked date: [PRICING_SOURCES.md](./PRICING_SOURCES.md)
- Provider model pages: the links in the provider table above.
