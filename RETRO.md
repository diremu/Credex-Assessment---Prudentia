# Retrospective

## 1. The hardest bug: model switching

The hardest bug was in `chooseRecommendedRate()`: a workload could get “current model kept” even when a cheaper model on the same quality floor existed. The user-visible symptom was that no alternatives appeared until the quality requirement was changed to **“Cheapest that works.”**

I first suspected the pricing data or the tier mapping, so I checked the rates and ran the same workload across quality requirements. The arithmetic was fine; changing the requirement changed whether a recommendation appeared. That pointed at the candidate filter rather than the cost formula. Reading the function exposed two problems.

First, candidates were selected with `isCurrent(rate) || floorTiers.includes(rate.tier)`. For a line already using a small model with a `good_enough` floor (flagship/mid), only the current small model was eligible at its tier. Every alternative was a more expensive flagship or mid model, so the engine correctly kept the current model—but it never compared other small models. Relaxing the floor to `cheapest_that_works` added the small tier, which is why alternatives suddenly appeared.

Second, the function tried a same-provider downgrade first and returned it before checking other providers. For `gpt-6.3-astra` marked `good_enough`, that recommended OpenAI GPT-6.1 Terra at about $15/month instead of Mistral 5 Flash at $2.70/month.

I replaced the two-phase search with one rule: eligible tiers are the quality floor plus the current model’s tier, and the cheapest eligible model wins across all providers. Provider identity only breaks cost ties. I added regression tests for below-floor same-tier comparison, cross-provider cheapest selection, and frontier-only selection. All 40 tests pass. The bug was hard because the math was right, the UI made the omission look intentional, and the original tests encoded the wrong preference.

## 2. A decision I reversed

I originally chose **same-provider-first** model selection. The reasoning was practical: keeping a team on the same vendor avoids migration work, prompt retuning, and procurement friction. The engine would try a cheaper model from the current provider first and only look at other providers if no same-provider option was cheaper.

I reversed that decision after testing a real prompt with `gpt-6.3-astra` and `good_enough`. The same-provider route recommended GPT-6.1 Terra at $15/month, while Mistral 5 Flash cleared the same mid-tier floor at $2.70/month. The tool was optimizing for vendor convenience, not savings. The product goal is to find savings without compromising quality, so migration friction should be a tie-breaker, never a reason to hide an 82% cheaper option on the same floor.

I removed the same-provider first pass and made `pickBestRate()` compare every eligible model globally. Same-provider preference remains only when two eligible models cost the same, followed by higher tier and catalog order. This also simplified the function: one candidate set, one comparison, one explanation. The change required updating tests and docs that had treated same-provider preference as a requirement. What convinced me was not a new feature request; it was seeing one concrete report leave most of the savings on the table.

## 3. How the intake prompt evolved

The input that broke an early prompt was the placeholder-style description:

> “We run a UI design bot using GPT-4o and maybe about 100k tokens in chat for a month. We also run a nightly bot that tags 200k tickets per month.”

The early prompt asked for JSON and listed some general instructions, but it did not give the model the exact catalog IDs or define the workload fields carefully. The model returned `gpt-4o` as a model name, even though the catalog has no such entry. It also treated “100k tokens in chat for a month” inconsistently, omitted request counts for the nightly bot, and did not mark the nightly job as batch-eligible. Some replies arrived wrapped in Markdown fences.

I tried making the prose instructions longer first. That helped slightly but still produced unpredictable field names and invented model IDs. What worked was making the prompt more constrained and moving validation into code:

- Inject the live provider/model list from `catalog.mjs` into every prompt.
- Require exact IDs, with an explicit escape hatch: use `model: "other"` and put the real name in `customModel`.
- Define `repeatedPrefixShare` and `batchEligibleShare` in plain terms, including the 24-hour batch window.
- Map task types to default quality requirements instead of letting the model invent a policy.
- Tell the model to estimate round request/token numbers when values are missing, then show every field as inferred for review.
- Use `temperature: 0` and JSON response mode, with a code-fence stripper as fallback.
- Re-validate with Zod and normalize counts and percentages in the client.

Now the GPT-4o input becomes `openai` + `other` + `customModel: "GPT-4o"`, and the user can correct the estimated numbers before calculating a report.

## 4. How I used AI coding tools

I used an AI coding agent (OpenCode) for implementation passes, refactors, test scaffolding, and first drafts of documentation. I used chat-style AI assistance to think through the pricing rules, the share-link design, and landing-page copy. It was most useful for boilerplate: React form components, Zod schemas, repetitive test fixtures, and turning rough notes into structured Markdown.

I did not trust it with the things that needed a source of truth or a security boundary. I manually checked provider pricing pages and model tiers before accepting rates, kept the Gemini key server-side, and reviewed the share-token schema and preview escaping. I also treated the model-selection policy as a product decision, not something to let a coding assistant invent.

It was wrong once in a way that mattered. The assistant implemented `chooseRecommendedRate()` with a same-provider-first pass and a test asserting that behavior. It looked reasonable and the suite passed, but it encoded the wrong product rule: it hid cheaper cross-provider options and failed to compare below-floor models with same-tier rivals. I caught it by testing a real prompt and noticing that no alternatives appeared until I changed the quality requirement. We fixed the selector and replaced the test with regression tests for cross-provider and same-tier selection. That experience is why I kept AI on scaffolding and required exact-number tests plus my own review for pricing logic.

## 5. Self-rating

- **Discipline: 8/10** — I shipped a working increment on each of the six days and kept the build log honest, though I left documentation and deployment work late in the week and did not track hours precisely every day.
- **Code quality: 7/10** — the deterministic engine, shared codec, and validation are clean and covered by 40 tests, but there are still rough edges such as no explicit Gemini timeout, no component tests, and only in-memory rate limiting.
- **Design sense: 8/10** — the landing page, intake flow, and report have a coherent visual system, clear hierarchy, and responsive layouts, though some dense report and form areas could be simplified.
- **Problem-solving: 8/10** — I traced the model-selection bug to its policy root cause and fixed it with regression tests, but it took a real-user test to surface it and I should have tested the tier matrix earlier.
- **Product thinking: 7/10** — the quality floor, privacy model, and shareable report are strong, but GTM, metrics, and private sharing/export were late or still incomplete.
