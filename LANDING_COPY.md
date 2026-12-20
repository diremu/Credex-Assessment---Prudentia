# Landing page copy

Live page: <https://prudentia-delta.vercel.app/>

## Hero

**Headline (6 words):** Trim the excess bills with us.

**Subheadline (21 words):** Describe your LLM workload in plain English. Prudentia finds cheaper models, missing pricing levers, and what your bill should actually be.

**Primary CTA:** Reduce my bill

**Secondary CTA:** See a sample report

**Supporting line:** Prices from 7 providers and 35 models, checked December 2026. Deterministic pricing · No login required.

## Social proof block

> **Mock social proof — illustrative placeholders only.** These names, quotes, and
> numbers are not real customers. Replace with real, permissioned quotes and
> verified logos before publishing.

- **"We found $1,830/month in savings before touching a single prompt."** — Mock quote, Head of AI at a mock Series B workflow SaaS (illustrative)
- **"I forwarded the report to our CFO instead of rebuilding a spreadsheet."** — Mock quote, VP Engineering at a mock 40-person dev-tools company (illustrative)
- **"The quality floor is what made us trust it. It didn't recommend a race-to-the-bottom model."** — Mock quote, Staff ML Engineer at a mock fintech (illustrative)

Supporting mock stat bar (illustrative): 7 providers · 35 models · 4 savings levers · list prices checked 18 Dec 2026.

## FAQ

### Is my data stored?

No account or database is needed, and Prudentia does not store your workload descriptions or reports on its servers. Your draft stays in your browser's `localStorage`. When you use plain-English extraction, the description is sent to the server and Gemini only to turn it into structured lines; the API key stays server-side and the text is not saved by Prudentia. A share link is self-contained: the workload inputs (including the line names) are encoded in the URL, so anyone with the link can open the report — leave confidential details out of line names.

### How accurate is this?

Every dollar comes from deterministic provider list prices checked on 18 December 2026, not from an LLM. Accuracy depends on the workload inputs you confirm: extraction estimates requests, tokens, caching share, and batch share, and flags every inferred field for review before you calculate. The engine assumes list prices, excludes taxes, negotiated discounts, cache-write premiums, and storage fees, and uses peak rates for DeepSeek. Treat the report as a defensible list-price estimate, then verify on your invoice and your own evaluation set.

### Which providers and models are included?

Seven providers and 35 priced models: OpenAI, Anthropic, Google Gemini, xAI (Grok), Mistral, DeepSeek, and Groq (open-weight hosts). Rates, context-token cliffs, batch multipliers, and prompt-caching read rates are documented in `PRICING_SOURCES.md`, with links to each provider's official pricing page.

### What if my model is not listed?

Pick **Other (not listed)** and type the model name. Prudentia keeps the name visible, marks the line **Not priced**, and excludes it from dollar totals instead of guessing a rate or silently swapping it for a similar model.

### What does the quality setting change?

It sets the lowest model tier the optimizer may recommend. **Must stay frontier** considers flagship models only; **Good enough is fine** considers flagship and mid-tier models; **Cheapest that works** considers flagship, mid-tier, and small models. The current model's tier is always eligible so a line that is already below the floor can be compared with same-tier rivals; the engine never recommends outside the quality floor.
