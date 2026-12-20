# Customer conversations

Three real conversations, 10–15 minutes each, with people who pay for LLM APIs.

## 1. Ebunrere Adebanjo — freelancer

- **Role:** Freelance product engineer (4 years)
- **Company stage:** Solo freelancer, four active client projects
- **Approx. monthly LLM spend:** ~$220/month API (ChatGPT, Gemini) plus personal Claude Pro (~4 months)
- **Call length:** 10–15 minutes

**Notes**

- Client apps use separate OpenAI/Google API keys; one project has stayed on GPT-6.3 Astra since launch, another uses Gemini Flash for summaries.
- Tried a cheaper model once; output got worse on the task the client cared about, so he reverted.
- Has no time to run model comparisons per project. Would trust a recommendation that shows the trade-off, not just lowest price.
- Privacy boundary is prompt content and client data, not workload numbers. Wants a report he can forward when an invoice changes.

**Quotes**

- "Yeah I’m subbed to Claude Pro."
- "I have Claude Pro for me, but the client apps run on API keys"
- "Sometimes the model is overkill for the tasks but i already have the sub so not much i can do."

**Most surprising**

He only thought about his AI bill when his card was declined, and his privacy concern was prompts, not workload numbers. He would share workload shape if the report could go to a client.

**What it changed in Prudentia**

Added opening a shared report as an editable draft so a freelancer can adapt a shared workload.

## 2. Mark Omogo — engineering lead at NITDA

- **Role:** Software lead
- **Company stage:** Key government IT agency (NITDA)
- **Approx. monthly LLM spend:** ~$1,400/month API (Claude, ChatGPT) plus company Claude Pro seats
- **Call length:** 10–15 minutes

**Notes**

- Owns AI budget across API spend and Claude Pro seats.
- Team starts on the best model and downgrades when cost gets high, with no repeatable rule. Cheaper attempts fail on a few examples and the team reverts; decisions are anecdotal.
- Needs list price, pricing date, assumptions, and quality floor to defend a number to procurement and security. A vendor change triggers extra review.

**Quotes**

- "The API bill has just been growing. Every single month for a while now, the bill is always larger than the month before."
- "I also need to know whether the recommendation is a different vendor, because that requires verification we dont have time to perform."
- "I'd say migration isn't too much of an issue for me. My main gripe is usually the loss of quality."

**Most surprising**

He did not dispute the savings claim. His first objection was defensibility: he needs math, pricing date, and quality assumptions he can take to procurement.

**What it changed in Prudentia**

Made the engine deterministic and auditable: versioned list prices, a visible "List prices as of" date, and documented sources.

## 3. Joshua Adenugah — software engineer at NITDA

- **Role:** Software engineer
- **Company stage:** Established public-sector agency (NITDA); same company Claude Pro subscription as Mark
- **Approx. monthly LLM spend:** ~$1,100/month for this pipeline (up from ~$600), within the team's ~$1,400/month API total
- **Call length:** 10–15 minutes

**Notes**

- Runs a document extraction and RAG pipeline: ~150,000 requests/month, ~1,200 input and ~300 output tokens per request.
- Wants the cheapest model that clears the task's quality bar, with task-specific floors: "must stay frontier" for table extraction, "good enough" for summaries.
- Batch matters because the nightly backfill can wait; caching assumptions need to be visible.
- Would take a report to Mark but would test recommendations on an eval set before switching.

**Quotes**

- "It started around $600 and crept to $1,100 after we added retries and longer prompts."
- "I need the cheapest model that still clears the quality bar for my weekly tasks."
- "If the tool lets me say select tiersfor the table extraction and ‘good enough’ for the summary, that is useful."
- "I would want to test the recommendation on our eval set before we switch anything."

**Most surprising**

The cheaper model was not uniformly worse. It passed clean PDFs and failed specifically on scanned tables—the documents the team cared about most. Quality was task-specific.

**What it changed in Prudentia**

- Per-line quality requirement mapped to `must_stay_frontier`, `good_enough`, and `cheapest_that_works`; the engine never recommends outside the floor.
- Ordered levers (model downgrade, caching, batch) with inputs per line, plus a line-by-line breakdown to seed an eval.
