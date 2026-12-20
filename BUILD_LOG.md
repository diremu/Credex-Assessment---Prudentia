# Build Log

## Assumptions

During the construction of this project, I'm assuming a couple of things. My main assumption is that this would be enough to get me selected.
My assumptions are as follows:

- That the last published price for tokens of retired models still hold true till this day and are accessible via a plan.
- The prices documented in Pricing sources are assumed to not have any price changes in the future.
- The workload pipeline is steady, although in a lot of situations there may be fluctuations in any given month for any amount of reasons.

## Day 1 — 2026-12-15

Hours worked: 5
Shipped today: Initialized the base app and deliverables, built the responsive navbar, and implemented the landing page with reusable styles and components.
Learned: Nothing new.
Stuck on: Minor landing page bugs.
Tomorrow: Build the main CTA pages and sections.

## Day 2 — 2026-12-16

Hours worked: 4
Shipped today: Built the optimize page and its components, updated landing visuals, and drafted MODEL_TIERS.md; temporarily disabled extraction while the parsing contract was unsettled.
Learned: Nothing new.
Stuck on: Reliably parsing plain-English workload descriptions with an LLM.
Tomorrow: Finish extraction and connect it to the optimize page.

## Day 3 — 2026-12-17

Hours worked: 7
Shipped today: Set up the Node API server with per-device rate limiting, wired the Gemini extraction prompt through the server, and completed the optimize-page pipeline.
Learned: How to keep a stable device ID and keep the Gemini key server-side.
Stuck on: Token costs and pricing rules for the chosen models.
Tomorrow: Build the deterministic cost engine, report page, and shareable links.

## Day 4 — 2026-12-18

Hours worked: 6
Shipped today: Deterministic cost engine, server catalog and pricing table, catalog/extract/report APIs, report page, shareable workload links, and PRICING_SOURCES.md.
Learned: Provider pricing differs on caching/batch stacking and context cliffs, so levers need a fixed order and explicit per-provider rules.
Stuck on: Nothing.
Tomorrow: Add per-report link previews, fix edge cases, and finish docs.

## Day 5 — 2026-12-19

Hours worked: 6
Shipped today: Fixed model selection to compare cheapest eligible models across providers and below-floor same-tier rivals; added regression tests and updated pricing/tier docs. Added per-report Open Graph/Twitter previews with a shared share codec and branded OG image.
Learned: Previews need server-injected meta tags because crawlers do not run the SPA; a quality floor is a minimum bar, not a target list.
Stuck on: Production hosting, a crawler preview check, and remaining docs.
Tomorrow: Finish docs, tighten CI, add screenshots, and deploy.

## Day 6 — 2026-12-20

Hours worked: 6
Shipped today: Updated CI with lint, typecheck, test, build, and deploy-hook jobs; trimmed all assessment docs and dropped the demo video in favor of screenshots; added Vercel serverless endpoints and rewrites; switched extraction to gemini-3.5-flash-lite with a 20-second timeout; deployed to Vercel; added a Render blueprint and postinstall build after Render served 500s for a missing dist; captured landing/optimize/report screenshots. Test (40/40), lint, typecheck, and build pass.
Learned: Only the HTML shell needs server rendering for report previews; sharing the codec and cost engine prevents preview drift. A fast extraction model with a hard timeout matters for user-visible latency.
Stuck on: The deploy hook returns 405 for POST and 500 for GET, so CI warns instead of auto-deploying; production is deployed with the Vercel CLI.
Tomorrow: Fix or replace the deploy hook, then share the tool with the first cohort of target users.
