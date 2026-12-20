# Retrospective

## 1. The hardest bug: model switching

The hardest bug was in `chooseRecommendedRate()`: a workload could show “current model kept” even when a cheaper eligible model existed. It only appeared after switching the quality requirement to “Cheapest that works.”

I checked the pricing table and ran the same workload across quality settings. The math was fine; the candidate filter was wrong. Candidates were `isCurrent(rate) || floorTiers.includes(rate.tier)`. For a small current model on a `good_enough` floor (flagship/mid), only the current small model was eligible, so every alternative looked more expensive. Relaxing the floor added the small tier and suddenly showed options. The function also tried a same-provider downgrade first: on `gpt-6.3-astra` with `good_enough`, it picked GPT-6.1 Terra at $15/month instead of Mistral 5 Flash at $2.70.

I replaced both with one rule: eligible tiers are the quality floor plus the current model's tier, and the cheapest eligible model wins across providers; provider only breaks ties. I added regression tests for same-tier, cross-provider, and frontier selection. All 40 tests pass. It was hard because the math was right and the original test encoded the wrong preference.

## 2. A decision I reversed

I first chose same-provider-first model selection: keep teams on their current vendor to avoid migration, prompt retuning, and procurement friction, and only look at other providers if no same-provider model was cheaper.

I reversed it after testing `gpt-6.3-astra` with `good_enough`. The same-provider route recommended GPT-6.1 Terra at $15/month; Mistral 5 Flash cleared the same mid-tier floor at $2.70/month. The tool was optimizing for vendor convenience, not savings. Migration friction should be a tie-breaker, never a reason to hide an 82% cheaper option.

I removed the same-provider first pass and made `pickBestRate()` compare all eligible models globally. Same provider remains the first cost tie-breaker, then higher tier, then catalog order. One candidate set and one comparison also made the code simpler. I updated tests and docs that treated same-provider preference as a requirement; one concrete report showed how much savings we were leaving behind.

## 3. How the intake prompt evolved

The input that broke an early prompt was: “We run a UI design bot using GPT-4o and maybe about 100k tokens in chat for a month. We also run a nightly bot that tags 200k tickets per month.”

The early prompt asked for JSON but did not list exact catalog IDs or define fields carefully. The model returned `gpt-4o`, which is not in the catalog; it treated “100k tokens in chat for a month” inconsistently, omitted request counts for the nightly bot, missed batch eligibility, and sometimes wrapped replies in Markdown fences.

Making the prose longer barely helped. What worked was constraining the prompt and moving checks into code: inject live provider/model IDs from `catalog.mjs`, require exact IDs with an `other` + `customModel` escape hatch, define repeated-prefix and batch shares in plain terms, map task types to default quality requirements, ask for round estimates, use `temperature: 0` with JSON mode, and re-validate with Zod. GPT-4o now becomes `openai` + `other` + `customModel: "GPT-4o"`, with every field flagged for review.

## 4. How I used AI coding tools

I used an AI coding agent (OpenCode) for implementation passes, refactors, test scaffolding, and first drafts of docs, and chat-style AI for pricing-rule thinking, share-link design, and landing copy. It was most useful for boilerplate: React forms, Zod schemas, test fixtures, and turning rough notes into Markdown.

I did not trust it with sources of truth or security boundaries. I checked provider pricing pages and model tiers myself, kept the Gemini key server-side, and reviewed share-token validation and preview escaping. Model-selection policy was a product decision, not something to delegate.

It was wrong in a way that mattered. The assistant wrote `chooseRecommendedRate()` with a same-provider-first pass and a test asserting that behavior. Tests passed, but the rule hid cheaper cross-provider options and skipped same-tier rivals for below-floor models. I caught it by testing a real prompt and wondering why no alternatives appeared until I changed the quality setting. We replaced the selector and its test with regression tests. Since then I kept AI on scaffolding and required exact-number tests and my own review for pricing logic.

## 5. Self-rating

- **Discipline: 8/10** — I shipped a working increment on each of the six days and kept the build log honest about what slipped, though docs, screenshots, and deployment all landed late on the final day.
- **Code quality: 7/10** — the deterministic cost engine, shared share codec, and API validation are clean and covered by 40 tests, but component tests, browser end-to-end tests, and shared rate limiting across instances are still missing.
- **Design sense: 8/10** — the landing, intake, and report pages share a coherent visual system and responsive layout, though the dense review form and long report tables could be simplified further for first-time users.
- **Problem-solving: 8/10** — I traced the model-selection bug to its policy root cause and fixed it with cross-provider regression tests, but it took a real user prompt to surface and I should have tested the full tier matrix earlier.
- **Product thinking: 7/10** — per-line quality floors, the stateless privacy model, and shareable reports are strong, while private links, PDF/CSV export, and saved history remain unfinished and would need validation before launch.
