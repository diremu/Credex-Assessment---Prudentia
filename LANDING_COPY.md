# Landing page copy

Live page: <https://prudentia-delta.vercel.app/>

## Hero

- **Headline (6 words):** Trim the excess bills with us.
- **Subheadline (21 words):** Describe your LLM workload in plain English. Prudentia finds cheaper models, missing pricing levers, and what your bill should actually be.
- **Primary CTA:** Reduce my bill
- **Secondary CTA:** See a sample report
- **Supporting line:** Prices from 7 providers and 35 models, checked December 2026. Deterministic pricing · No login required.

## Social proof (MOCK)

> **Mock social proof — illustrative placeholders, not real customers. Replace with permissioned quotes and verified logos before publishing.**

- "We found $1,830/month in savings before touching a single prompt." — Mock quote, Head of AI at a mock Series B SaaS (illustrative)
- "I forwarded the report to our CFO instead of rebuilding a spreadsheet." — Mock quote, VP Engineering at a mock 40-person dev-tools company (illustrative)
- "The quality floor made us trust it. It didn't recommend a race-to-the-bottom model." — Mock quote, Staff ML Engineer at a mock fintech (illustrative)

Stat strip (illustrative): 7 providers · 35 models · 3 savings levers · list prices checked 18 Dec 2026.

## FAQ

### Is my data stored?

No accounts or database. Workload drafts stay in your browser's `localStorage`. Plain-English extraction sends the description to our server and Gemini only to structure it; Prudentia does not save the text. Share links are self-contained — workload inputs, including line names, are encoded in the URL, so anyone with the link can open the report. Keep confidential details out of line names.

### How accurate is this?

Every dollar comes from deterministic list prices checked 18 December 2026, not an LLM. Accuracy depends on the workload inputs you confirm: extraction estimates requests, tokens, caching share, and batch share, and flags inferred fields for review. The engine uses list prices and excludes taxes, negotiated discounts, cache-write premiums, and storage fees. Treat it as a defensible list-price estimate, then verify against your invoice and eval set.

### Which providers and models are included?

Seven providers and 35 priced models: OpenAI, Anthropic, Google Gemini, xAI (Grok), Mistral, DeepSeek, and Groq (open-weight hosts). Rates, context cliffs, batch multipliers, and cache-read rates are documented in `PRICING_SOURCES.md` with official pricing links.

### What if my model is not listed?

Pick **Other (not listed)** and type the model name. Prudentia keeps the name visible, marks the line **Not priced**, and excludes it from dollar totals instead of guessing a rate.

### What does the quality setting change?

It sets the lowest model tier the optimizer may recommend: **Must stay frontier** (flagship only), **Good enough is fine** (flagship and mid-tier), or **Cheapest that works** (flagship, mid-tier, and small). The current model's tier is always eligible so below-floor models can be compared with same-tier rivals; the engine never recommends outside the floor.
