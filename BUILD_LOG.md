# Build Log

## Day 1 — 2026-12-15

Hours worked: 5
Shipped today: Initialized the base app and deliverables, built the responsive navbar, and implemented the landing page with reusable styles and supporting components.
Learned: Nothing new.
Stuck on: Minor landing page bugs.
Tomorrow: Build the main CTA pages and sections.

## Day 2 — 2026-12-16

Hours worked: 4
Shipped today: Built the optimize page and its components, updated the landing page visuals, and drafted MODEL_TIERS.md; temporarily disabled extraction while the parsing contract was still unsettled.
Learned: Nothing new.
Stuck on: How to parse plain-English workload descriptions reliably with an LLM.
Tomorrow: Finish the extraction path and connect it to the optimize page.

## Day 3 — 2026-12-17

Hours worked: 7
Shipped today: Set up the Node API server with per-device rate limiting, wired the Gemini extraction prompt from the frontend through the server, and completed the optimize-page pipeline.
Learned: How to track users with a stable device ID and keep the Gemini API key server-side.
Stuck on: Token costs and pricing rules for the chosen models.
Tomorrow: Build the deterministic cost engine, report page, and shareable workload links.

## Day 4 — 2026-12-18

Hours worked: 6
Shipped today: Deterministic LLM cost engine with server-side catalog and provider pricing table, API endpoints for catalog/extract/report, the report page, shareable workload links, and PRICING_SOURCES.md.
Learned: Provider pricing rules differ in stacking and context thresholds (batch/cache, long-context cliffs, off-peak windows), so levers need a fixed order and explicit per-provider rules to avoid double counting.
Stuck on: Nothing.
Tomorrow: Add rich per-report link previews, fix any engine edge cases, and finish the submission docs.

## Day 5 — 2026-12-19

Hours worked: 6
Shipped today: Fixed the model-selection engine so it compares cheapest eligible models across providers and lets below-floor models be compared with same-tier rivals; added regression tests and updated pricing/tier docs. Added per-report Open Graph and Twitter previews with a shared share-token codec and server-side meta injection, plus the branded OG image.
Learned: Rich link previews need server-injected meta tags because crawlers do not run the SPA. A quality floor is a minimum bar, not a list of target tiers.
Stuck on: Production hosting and a real crawler preview check were still pending, and several assessment docs were still empty.
Tomorrow: Finish the remaining docs, tighten the CI workflow, add screenshots, and deploy the Node server.

## Day 6 — 2026-12-20

Hours worked: 6
Shipped today: Updated the CI workflow with lint, typecheck, test, build, and deploy jobs, adding a Vercel CLI deploy path that injects backend env values from GitHub secrets/vars; finished ARCHITECTURE.md and wrote root README.md, GTM.md, UNIT_ECONOMICS.md, PROMPTS.md, METRICS.md, LANDING_COPY.md, and rewrote RETRO.md, TESTS.md, and CUSTOMER_CONVERSATIONS.md. Added Vercel serverless endpoints and rewrites, switched extraction to gemini-3.5-flash-lite with a 20-second timeout, deployed production at https://prudentia-delta.vercel.app, verified live report/share/preview/extraction endpoints, captured landing/optimize/report screenshots, and recorded a 25-second demo video. Full test (40/40), lint, typecheck, and build pass.
Learned: Only the HTML shell needs server-side rendering for per-report social previews; the rest of the app can stay a static SPA served by the same small Node process or Vercel functions. Keeping the share codec and cost engine shared between browser and server prevents preview drift. A faster extraction model with a hard timeout matters more than the nominally default model when latency is user-visible.
Stuck on: The configured deploy hook returned HTTP 405 for POST, so the workflow now retries with GET and logs a warning instead of failing CI; the production deploy was manual through the Vercel CLI. The demo video is silent.
Tomorrow: Connect a Vercel deploy hook as DEPLOY_HOOK_URL and set PRODUCTION_URL, verify post-push auto-deploy and a live crawler preview, then share the tool with the first cohort of target users.
