# Customer conversations

Notes from three real conversations, 10–15 minutes each, with people who pay for LLM APIs: developers, founders, or engineering leads.

---

## 1. Ebunrere Adebanjo — freelancer

- **Role:** Freelance product engineer for 4 years
- **Company stage:** Solo independent freelancer; four active client projects
- **Approx. monthly LLM spend:** ~$220/month on API usage across ChatGPT and Gemini, plus a personal Claude Pro subscription
- **Call length:** 10–15 minutes

**Notes**

- Subscribed to Claude Pro personally about four months ago. Uses it for day-to-day coding and writing.
- Client products run on separate API keys, mostly OpenAI and Google. He does not compare the subscription and API spend.
- One of his recent client project has stayed on GPT-6.3 Astra since inception. Another uses Gemini Flash for summaries.
- Tried a cheaper model once, but the output got worse on the task the client cared about, so he reverted.
- Does not have time to run a proper model comparison for every project.
- Would trust a recommendation if it showed the trade-off, not just the lowest price.
- Wants a report he can forward to a client when the invoice changes.
- Privacy boundary is prompt content and client data, not workload numbers.

**Direct quotes**

- "Yeah I’m subbed to Claude Pro."
- "I have Claude Pro for me, but the client apps run on API keys"
- "Sometimes the model is overkill for the tasks but i already have the sub so not much i can do."

**Most surprising**

He only thought about his AI bill when his card was declined, and his privacy objection was about prompts—not the workload numbers. He was willing to share the shape of the workload if the report could be forwarded to a client.

**What it changed in Prudentia**

- Added the ability to open a shared report as an editable draft, so a freelancer can adapt a shared workload.

---

## 2. Mark Omogo — engineering lead at NITDA

- **Role:** Software lead
- **Company stage:** Key Government Agency on IT
- **Approx. monthly LLM spend:** ~$1,400/month on API usage across Claude and Chat-GPT, plus company-provided Claude Pro seats
- **Call length:** 10–15 minutes

**Notes**

- Owns the AI budget across cloud API spend and Claude Pro seats.
- Team starts with the best model and downgrades if it is too expensive, but has no repeatable rule.
- Cheaper-model attempts fail on a few examples, after which the team reverts. Decisions are anecdotal.
- Needs list price, pricing date, assumptions, and the quality floor to defend a number.
- A recommendation that changes vendor triggers a security and quality review.

**Direct quotes**

- "The API bill has just been growing. Every single month for a while now, the bill is always larger than the month before."
- "I also need to know whether the recommendation is a different vendor, because that requires verification we dont have time to perform."
- "I'd say migration isn't too much of an issue for me. My main gripe is usually the loss of quality."

**Most surprising**

He did not push back on the savings claim itself. His first objection was defensibility: he needs to take the math, pricing date, and quality assumption to procurement and security review. He needs a process he can trust will give an alternative without ruining his AI quality floor.

**What it changed in Prudentia**

- Made the cost engine deterministic and auditable: list prices from the versioned pricing table, with a visible "List prices as of" date in the report and docs.

---

## 3. Joshua Adenugah — software engineer at NITDA

- **Role:** Software engineer
- **Company stage:** Established public-sector agency (NITDA); same company Claude Pro subscription as Mark
- **Approx. monthly LLM spend:** ~$1,100/month for this pipeline (up from ~$600), within the team’s ~$1,400/month API total
- **Call length:** 10–15 minutes

**Notes**

- Runs a document extraction and RAG pipeline: ~150,000 requests/month, ~1,200 input and ~300 output tokens per request.
- Wants the cheapest model that clears the quality bar, with task-specific floors: "must stay frontier" for table extraction, "good enough" for summaries.
- Batch is a real lever because the nightly backfill can wait; caching assumptions need to be visible.
- Would take a report to Mark, but would test the recommendation on an eval set before switching.

**Direct quotes**

- "It started around $600 and crept to $1,100 after we added retries and longer prompts."
- "I need the cheapest model that still clears the quality bar for my weekly tasks."
- "If the tool lets me say select tiersfor the table extraction and ‘good enough’ for the summary, that is useful."
- "I would want to test the recommendation on our eval set before we switch anything."

**Most surprising**

The cheaper model was not uniformly worse. It passed clean PDFs and failed specifically on scanned tables—the documents the team cared about most. Quality was task-specific.

**What it changed in Prudentia**

- Made the **quality requirement per workload line**, mapped to `must_stay_frontier`, `good_enough`, and `cheapest_that_works`.
- Ensured the engine never recommends outside the quality floor and compares below-floor models with same-tier rivals instead of silently keeping them.
- Separated **model downgrade, prompt caching, and batch pricing** into ordered levers with batch/caching inputs per line; added a line-by-line breakdown so the report can seed an eval, not force a migration.

---

## Common threads

- All three pay for an AI subscription but the real optimization problem is API spend inside products.
- Quality is the main blocker to switching. Ebunrere reverted after a quality drop; Joshua needs an eval; Mark needs the quality floor documented.
- Trust comes from visible assumptions. List prices, pricing date, quality tier, and lever math matter more than a polished savings headline.
- Sharing is valuable, but privacy is a condition. Freelancers will forward a report; enterprise users worry about workload data in a public URL. Export and private links are follow-up work.
- The analyst and the budget owner are different people. Joshua builds the analysis; Mark defends it. The report has to work for both.
