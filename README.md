# Prudentia

Prudentia is a free LLM cost audit for engineering leaders and teams paying for LLM APIs. Describe your workload in plain English and it turns that into structured workload lines, picks the cheapest models that still clear each line's quality floor, and prices the missing caching and batch levers from deterministic provider list prices. No login, no stored reports — shared links carry the workload inputs in the URL.

**Live app:** <https://prudentia-delta.vercel.app>

## Screenshots and demo

**Demo video (25s, silent):** [screenshots/demo.mp4](./screenshots/demo.mp4)

| Landing | Optimize / review |
| --- | --- |
| ![Prudentia landing page](./screenshots/landing.png) | ![Describe workload and review extracted lines](./screenshots/optimize.png) |

![Deterministic LLM cost report](./screenshots/report.png)

## Quick start

**Prerequisites:** Node 24+, npm, and a Gemini API key for plain-English extraction. Reports, sharing, and the deterministic cost engine work without a Gemini key; manual workload entry works too.

### Run locally

```bash
git clone https://github.com/diremu/Credex-Assessment---Prudentia.git
cd Credex-Assessment---Prudentia/prudentia
cp server/.env.example .env      # then set GEMINI_API_KEY in .env
npm ci
npm run dev                     # http://localhost:5173
```

Vite mounts the API in-process during dev (`/api/catalog`, `/api/extract`, `/api/report`).

### Run the production build locally

```bash
cd prudentia
npm run build
npm start                       # http://localhost:6767, or set PORT
```

### Verify

```bash
cd prudentia
npm run lint
npm run typecheck
npm run test                    # 40 tests across 5 files
npm run build
```

### Deploy

The hosted deployment is Vercel, configured by `prudentia/vercel.json`: static `dist/` on the CDN plus Node functions in `prudentia/api/` for `/api/*` and `/report` preview injection. `api/report-page.mjs` includes `dist/index.html` and renders the same OG/Twitter tags as the Node server.

```bash
cd prudentia
npm ci
npx vercel link --project prudentia
npx vercel env add GEMINI_API_KEY production
npx vercel --prod
```

Any Node host works if it serves the built app with `node server/index.mjs`:

```bash
npm ci && npm run build && GEMINI_API_KEY=... npm start
```

A static-only host is not sufficient because `/api/*` and per-report preview metadata need a runtime.

#### CI and deployment env injection

`.github/workflows/ci.yml` runs `npm ci`, `lint`, `typecheck`, `test`, `build`, and uploads `prudentia/dist` on every push and pull request to `main` (Node 24).

On pushes to `main`, the `deploy` job has two paths:

1. **Vercel CLI deploy (preferred).** If the `VERCEL_TOKEN` secret is set, CI checks out the repo, injects any configured backend env values into Vercel's Production environment with `vercel env add`, and runs `vercel deploy --prod`. Only non-empty values are injected, so unset optional variables keep the app defaults. Set these in **Settings → Secrets and variables → Actions** (or the `production` environment):

   | Name | Kind | Required | Purpose |
   | --- | --- | --- | --- |
   | `VERCEL_TOKEN` | Secret | For CI deploy | Vercel access token with access to the `diremus-projects` team. |
   | `GEMINI_API_KEY` | Secret | For extraction | Synced to Vercel Production as the backend Gemini key. |
   | `GEMINI_MODEL` | Variable | No | Synced to Production; defaults to `gemini-3.5-flash-lite` when unset. |
   | `CORS_ORIGIN` | Variable | No | Optional `Access-Control-Allow-Origin` value. |
   | `EXTRACT_DEVICE_LIMIT`, `EXTRACT_IP_LIMIT`, `EXTRACT_WINDOW_MS`, `EXTRACT_TIMEOUT_MS` | Variables | No | Extraction rate limits and timeout; app defaults apply when unset. |
   | `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Variables | No | Override the checked-in IDs for `diremus-projects/prudentia` if you relink the project. |

   Empty env values are treated as unset by the server, so setting a GitHub variable only when you want to override a default is safe.

2. **Deploy hook fallback.** If `VERCEL_TOKEN` is unset, CI POSTs to `DEPLOY_HOOK_URL` (secret), retrying with GET on a 405; set `PRODUCTION_URL` as a repository variable to override the production environment link (defaults to `https://prudentia-delta.vercel.app`). If the hook is unset or returns a non-2xx status, the job logs a warning and CI still passes. Note that a generic deploy hook does not carry environment variables from GitHub — configure them on that host or use the Vercel CLI path above.

#### Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For extraction | — | Server-side Gemini key used only by `/api/extract`; never sent to the browser. CI syncs the `GEMINI_API_KEY` GitHub secret to Vercel Production when `VERCEL_TOKEN` is set. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model used to structure workload descriptions. |
| `PORT` | No | `6767` | Port for the local Node server (`npm start`). |
| `CORS_ORIGIN` | No | — | Optional explicit origin for API CORS when the frontend is hosted elsewhere. |
| `EXTRACT_DEVICE_LIMIT` | No | `10` | Extraction requests per device (`X-Device-Id`) per window. |
| `EXTRACT_IP_LIMIT` | No | `30` | Extraction requests per IP per window. |
| `EXTRACT_WINDOW_MS` | No | `3600000` | Rate-limit window in milliseconds. |
| `EXTRACT_TIMEOUT_MS` | No | `20000` | Upstream Gemini request timeout. |

## Decisions (trade-offs and why)

1. **Deterministic pricing instead of LLM arithmetic.** Rates, context cliffs, batch multipliers, and cache rules live in versioned code (`server/pricing.mjs`, `server/costEngine.mjs`); Gemini only structures the user's description. This makes every report reproducible, auditable, and testable without a network call. Trade-off: prices need maintenance when providers change, and the report is only as accurate as the user-confirmed workload inputs.
2. **Cheapest model across all providers, not same-provider first.** A provider-loyalty rule hid an 82% cheaper model on the same quality floor in testing. Same provider is now only a cost tie-breaker. Trade-off: recommendations can ask a team to migrate vendors, so the report exposes the model, tier, pricing date, and lever math for a security/quality review.
3. **Stateless URL share links instead of accounts or a database.** The workload inputs are encoded into `/report?w=...` with a shared Zod codec used by browser and server, so sharing is instant, reports are never stored, and previews can be regenerated on demand. Trade-off: links are long, cannot be revoked, and reveal line names to anyone holding the URL; private links/export are follow-up work.
4. **Small Node HTTP server + Vercel functions instead of a static-only SPA or a heavier framework.** Only social metadata needs server rendering, but `/api/*` must keep the Gemini key and rate limits server-side. A plain Node server (plus thin Vercel functions) lets the browser and server share the same cost engine and share codec with no framework/database overhead. Trade-off: production needs a Node runtime, not a static bucket.
5. **Per-line quality floors with the current tier always eligible.** One global "quality" switch either hid cheaper same-tier alternatives for below-floor models or let frontier work drop too far. Each task line gets its own floor (`must_stay_frontier`, `good_enough`, `cheapest_that_works`), and the current model's tier joins the candidates so below-floor models can be compared with rivals. Trade-off: more inputs on the review screen and editorial judgment in model tier placement.

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — diagram, data flow, stack rationale, LLM bounding, scaling to 10,000 reports/day.
- [PROMPTS.md](./PROMPTS.md) — extraction prompt, output schema, rationale, failed attempts.
- [PRICING_SOURCES.md](./PRICING_SOURCES.md) — per-model prices, official URLs, caching/batch rules, checked date.
- [MODEL_TIERS.md](./MODEL_TIERS.md) — quality tiers per task type, model placement sources, judgment calls.
- [TESTS.md](./TESTS.md) — every automated test, coverage, and how to run them.
- [BUILD_LOG.md](./BUILD_LOG.md) — daily log for all six build days.
- [RETRO.md](./RETRO.md) — hardest bug, reversed decision, prompt evolution, AI tool use, self-ratings.
- [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) — notes from three customer conversations.
- [GTM.md](./GTM.md) — target buyer, triggers, communities, first 100 users, week-1 targets.
- [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) — customer value, funnel, CAC by channel, $1M ARR math.
- [METRICS.md](./METRICS.md) — North Star, input metrics, instrumentation, reversal threshold.
- [LANDING_COPY.md](./LANDING_COPY.md) — hero, subheadline, CTA, mock social proof, FAQ.

App-level notes live in [prudentia/README.md](./prudentia/README.md).
