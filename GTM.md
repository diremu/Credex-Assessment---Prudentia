# Go-to-market plan

## Who we sell to

**Primary buyer:** Director/Head of AI Engineering, or VP Engineering, at a **Series A–C B2B software company (25–250 employees, $5M–$50M ARR)** with an AI feature already in production and **$5k–$50k/month in LLM API spend**.

**Users and influencers:** Staff AI/ML engineers and founding engineers who own the API keys and prompt pipelines; they feel the pain first and can run a report without procurement. **Economic buyer:** CTO/VP Engineering, usually with the CFO or Head of Finance co-signing during margin reviews. A secondary segment is seed/Series A companies (10–50 people) whose first AI feature has just crossed $2k/month.

## The trigger moment

They need Prudentia when:

- The monthly invoice jumps 30–100% after usage grows or retries/prompt length creep.
- The CFO or board asks for AI gross margin, cost per customer, or a gross-margin bridge before a raise.
- A provider changes prices (like the Gemini 3.8 Flash promotional-rate expiry on 1 January 2027), or a new model launches and the team asks whether to migrate.
- They are moving a nightly job to batch or trying prompt caching and want to know the actual trade-off.
- They need a defensible number for procurement/security review because changing vendor requires sign-off.

- Search terms to own: "reduce OpenAI API costs", "LLM cost calculator", "OpenAI API pricing calculator", "LLM token cost calculator", "prompt caching savings", "batch API discount", "GPT-6.3 Astra pricing", "Claude Opus 5.5 pricing", "AI gross margin", "LLM cost per request".

## Where they already are

- **Newsletters:** Ben's Bites, The Neuron, TLDR AI, Latent Space, Import AI, Simon Willison's Weblog/Newsletter, Lenny's Newsletter, and the FinOps Foundation newsletter.
- **Communities and Discords/Slacks:** AI Engineer community (swyx), Latent Space Discord, MLOps Community Slack, Hugging Face Discord, LangChain Forum, FinOps Foundation Slack, r/LocalLLaMA, r/LLMDevs, Hacker News (Show HN).
- **X lists/accounts:** the "AI Engineer" list and @swyx, "AI News" and @bentossell, @simonw, @natolambert, @finopsfoundation, and provider pricing accounts (@OpenAI, @AnthropicAI, @GoogleDeepMind, @GroqInc.) for price-change newsjacking.

## First 100 users in 30 days (no paid budget)

A "user" is someone who completes a report on a real workload, not a page view. No ads or sponsorships; the cost is founder time (~20 hours/week) plus existing credits.

| Motion | Target reports | Tactic |
| --- | ---: | --- |
| Warm network | 25 | Send 25 personal notes to engineering leads/CTOs with a 3-line teardown of a public workload; offer to run it live in 10 minutes. |
| Build-in-public on X | 25 | Post 3 short cost teardowns/week (public OSS AI products) with shareable Prudentia links; reply helpfully when people complain about API bills. |
| Communities | 25 | Show HN, two value-first posts in r/LLMDevs and r/LocalLLaMA, and answers in AI Engineer/Latent Space/FinOps Slacks; share the report only when it answers the question. |
| Micro-newsletter/creator pitches | 15 | Pitch 5 editorial teardowns or exclusive benchmark snippets to AI/FinOps newsletters; no paid placement, link back to the live report. |
| Public teardown artifacts | 10 | Publish 5 "we ran a real workload" posts comparing list prices and link the editable report so readers can rerun it with their own numbers. |

## The one channel only Meterline could use

**The Meterline Bill Index.** Meterline already sees real client LLM invoices and workloads across providers. Publish a quarterly anonymised benchmark of effective LLM spend, workload mix, and savings by task type; every participating client/operator gets a private "Cost Review" session and a Prudentia report. Distribute it through Meterline's existing client CFO/operator contacts and VC portfolio-operations partners. A generic calculator cannot reproduce proprietary cross-client benchmark data or the trust of an existing Meterline relationship; each report becomes both content and a warm introduction.

## What a good week 1 looks like

- 300–500 unique landing visitors from launch posts and warm intros.
- 120+ report starts, 60+ completed reports (≥50% completion after starting).
- 20+ share links/copies and 120+ opened shared-report views (the tool is being forwarded, not just tried alone).
- 6–8 booked calls from completed reports (≈10% report → call).
- 2 qualified opportunities or proposals; at least one report showing ≥$500/month modeled savings.
- Technical health: extraction success ≥98%, median report API response under 1 second, zero p95 errors.
