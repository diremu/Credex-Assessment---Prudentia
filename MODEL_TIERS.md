# Model tiers

Prudentia's picker lists up to five useful current models per provider plus an
**Other (not listed)** fallback in case the team's model is outdated or from another provider i'm unaware of. Tiers drive which models the optimizer considers
when a line is marked *Good enough is fine* or *Cheapest that works*; a line marked
*Must stay frontier* only compares against flagship models from competing providers.

Model list and pricing checked on **18 December 2026** (see [PRICING_SOURCES.md](./PRICING_SOURCES.md)).

| Provider | Flagship | Mid-tier | Small / cost-efficient | Specialist or legacy |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra (`gpt-6.3-astra`), GPT-6.2 Astra (`gpt-6.2-astra`) | GPT-6.2 Sol (`gpt-6.2-sol`), GPT-6.1 Terra (`gpt-6.1-terra`) | GPT-6 Luna (`gpt-6-luna`) | — |
| Anthropic | Claude Fable 5.2 (`claude-fable-5-2`), Claude Opus 5.5 (`claude-opus-5-5`) | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | Claude Haiku 5.5 (`claude-haiku-5-5`) | Claude Mythos 5.2 (`claude-mythos-5-2`, limited availability) |
| Google (Gemini) | Gemini 4 Carbon (`gemini-4-carbon`), Gemini 4 Neon (`gemini-4-neon`) | Gemini 4 Hydrogen (`gemini-4-hydrogen`), Gemini 3.8 Flash (`gemini-3.8-flash`) | Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | — |
| xAI (Grok) | Grok 4.7 (`grok-4.7`), Grok 4.6 (`grok-4.6`) | Grok 4.5 (`grok-4.5`), Grok 4.3 (`grok-4.3`) | — | Grok 4.20 Reasoning (`grok-4.20-0309-reasoning`) |
| Mistral | Mistral Large 4 (`mistral-large-4`) | Mistral 5 Flash (`mistral-5-flash`) | Mistral 5 Nano (`mistral-5-nano`), Mistral Small 4 (`mistral-small-2603`), Ministral 3 14B (`ministral-14b-2512`) | — |
| DeepSeek | DeepSeek V4 Pro (`deepseek-v4-pro`) | DeepSeek V4.1 Flash (`deepseek-flash`) | — | DeepSeek R1 (`deepseek-r1`), DeepSeek V3.2 (`deepseek-v3-2`), DeepSeek V3 (`deepseek-v3`, open-weights; last published prices) |
| Groq (open-weight) | GPT-OSS 120B (`openai/gpt-oss-120b`) | Llama 3.3 70B (`llama-3.3-70b-versatile`), Qwen3.8 27B (`qwen/qwen3.8-27b`) | GPT-OSS 20B (`openai/gpt-oss-20b`), Llama 3.1 8B (`llama-3.1-8b-instant`) | — |

## Selection rules (implemented cost engine)

1. **Quality floor.** Target tiers come from the line's quality requirement:
   *Must stay frontier* targets flagship; *Good enough is fine* targets flagship and
   mid-tier; *Cheapest that works* targets flagship, mid-tier, and small. The current
   model's tier always joins that target set, so a line already sitting below the
   requested floor can still be compared with same-tier rivals. The engine never
   recommends a model outside that set.
2. **Cheapest across providers.** Pick the cheapest eligible model regardless of
   provider, so migration convenience never hides a cheaper model from another
   provider on the same quality floor. Cost ties favour the current provider, then the
   higher quality tier, then the earlier catalog entry. If nothing is cheaper than the
   current model, keep it.
3. **Tier definitions.** *Must stay frontier* allows only flagship targets; *Good
   enough is fine* allows flagship and mid-tier targets; *Cheapest that works* allows
   flagship, mid-tier, and small targets. The line's current model is always eligible
   to stay, even if it sits outside those target tiers, and its tier joins the
   candidate tiers for the comparison.
4. **Batch and caching are independent of tier.** They stack with a model swap, which
   is why the optimizer evaluates levers in a fixed order without double counting.
5. **Open-weight hosts are not equivalent.** Groq runs OSS models at high speed;
   DeepSeek's open-weights can also be self-hosted, which changes the cost math and
   is treated separately from DeepSeek's first-party API. Groq's current models page
   lists Llama 3.3 70B and Llama 3.1 8B as Enterprise / Contact Sales; the catalog
   keeps their last publicly listed rates and flags that in the report note.

## Sources (models)

- OpenAI model list — <https://platform.openai.com/docs/models>
- Anthropic model overview and deprecations — <https://platform.claude.com/docs/en/about-claude/models/overview>
- Google Gemini API models — <https://ai.google.dev/gemini-api/docs/models>
- xAI models and pricing — <https://docs.x.ai/docs/models>
- Mistral models — <https://docs.mistral.ai/getting-started/models/models_overview/>
- DeepSeek API change log — <https://api-docs.deepseek.com/updates>
- Groq supported models — <https://console.groq.com/docs/models>
