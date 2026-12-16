# Model tiers

Prudentia's picker lists the top seven most useful current models per provider plus an
**Other (not listed)** fallback in case the teams model is outdated. Tiers drive which models the optimizer considers
when a line is marked *Good enough is fine* or *Cheapest that works*; a line marked
*Must stay frontier* only compares against flagship models from competing providers.

Information was sourced from available documentation on **16 December 2026**.

| Provider | Flagship | Mid-tier | Small / cost-efficient | Specialist or legacy |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra (`gpt-6.3-astra`), GPT-6.2 Astra (`gpt-6.2-astra`) | GPT-6.2 Sol (`gpt-6.2-sol`), GPT-6.1 Terra (`gpt-6.1-terra`) | GPT-6 Luna (`gpt-6-luna`) | — |
| Anthropic | Claude Fable 5.2 (`claude-fable-5-2`), Claude Opus 5.5 (`claude-opus-5-5`) | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | Claude Haiku 5.5 (`claude-haiku-5-5`) | Claude Mythos 5.2 (`claude-mythos-5-2`, limited availability) |
| Google (Gemini) | Gemini 4 Carbon (`gemini-4-carbon`), Gemini 4 Neon (`gemini-4-neon`) | Gemini 4 Hydrogen (`gemini-4-hydrogen`), Gemini 3.8 Flash (`gemini-3.8-flash`) | Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | — |
| xAI (Grok) | Grok 4.7 (`grok-4.7`), Grok 4.6 (`grok-4.6`) | Grok 4.5 (`grok-4.5`), Grok 4.3 (`grok-4.3`) | — | Grok 4.20 Reasoning (`grok-4.20-0309-reasoning`) |
| Mistral | Mistral Large 4 (`mistral-large-4`) | Mistral Medium 3.5 (`mistral-medium-2604`) | Mistral Small 4 (`mistral-small-2603`), Ministral 3 14B (`ministral-14b-2512`) | Devstral 2 (`devstral-2512`, coding) |
| DeepSeek | DeepSeek V4 Pro (`deepseek-v4-pro`) | DeepSeek V4.1 Flash (`deepseek-flash`) | — | DeepSeek R1 (`deepseek-r1`), DeepSeek V3.2 (`deepseek-v3-2`), DeepSeek V3 (`deepseek-v3`, open-weights/legacy) |
| Groq (open-weight) | GPT-OSS 120B (`openai/gpt-oss-120b`) | Llama 3.3 70B (`llama-3.3-70b-versatile`), Qwen3.8 27B (`qwen/qwen3.8-27b`) | GPT-OSS 20B (`openai/gpt-oss-20b`), Llama 3.1 8B (`llama-3.1-8b-instant`) | — |

## Selection rules (planned cost engine)

1. **Never downgrade past the line's quality floor.** A *Must stay frontier* line can
   only move between flagship models.
2. **Tier before vendor.** A mid-tier model from the same provider is often the
   cheapest upgrade path because it avoids migration and prompt re-tuning.
3. **Batch and caching are independent of tier.** They stack with a model swap, which
   is why the optimizer evaluates levers in a fixed order without double counting.
4. **Open-weight hosts are not equivalent.** Groq runs OSS models at high speed;
   DeepSeek's open-weights can also be self-hosted, which changes the cost math and
   is treated separately from DeepSeek's first-party API.

## Sources

- OpenAI model list — <https://platform.openai.com/docs/models>
- Anthropic model overview and deprecations — <https://platform.claude.com/docs/en/about-claude/models/overview>
- Google Gemini API models — <https://ai.google.dev/gemini-api/docs/models>
- xAI models and pricing — <https://docs.x.ai/docs/models>
- Mistral models — <https://docs.mistral.ai/getting-started/models/models_overview/>
- DeepSeek API change log — <https://api-docs.deepseek.com/updates>
- Groq supported models — <https://console.groq.com/docs/models>
