# Prudentia

Prudentia is a free LLM cost audit for engineering leaders and teams paying for LLM APIs. Describe a workload in plain English and it extracts structured lines, finds the cheapest model that clears each line's quality floor, and prices prompt caching and batch levers from deterministic list prices. No login or stored reports — share links carry the workload in the URL.

**Live app:** <https://prudentia-delta.vercel.app>

## Screenshots

| Landing | Optimize / review | Report |
| --- | --- | --- |
| ![Landing page](./screenshots/landing.png) | ![Workload review](./screenshots/optimize.png) | ![Cost report](./screenshots/report.png) |

## Quick start

Requires Node 24+, npm, and a Gemini API key for plain-English extraction. Manual entry, reports, and sharing work without a key.

```bash
git clone https://github.com/diremu/Credex-Assessment---Prudentia.git
cd Credex-Assessment---Prudentia/prudentia
cp server/.env.example .env      # set GEMINI_API_KEY for extraction
npm ci
npm run dev                     # http://localhost:5173
```

Local production build and checks:

```bash
npm run build && npm start      # http://localhost:6767 (PORT overrides)
npm run lint && npm run typecheck && npm run test   # 40 tests, 5 files
```

### Deploy

Vercel is configured by `prudentia/vercel.json`: static `dist/` plus Node functions in `prudentia/api/` for `/api/*` and per-report `/report` preview tags.

```bash
cd prudentia
npm ci
npx vercel link --project prudentia
npx vercel env add GEMINI_API_KEY production
npx vercel --prod
```

Any Node host works with `npm ci --include=dev && npm run build` then `GEMINI_API_KEY=... npm start`. A static-only host breaks `/api/*` and previews.

**Render:** deploy the repo as a Node web service using the checked-in `render.yaml` (Blueprint), or set Root Directory `prudentia`, Build Command `npm ci --include=dev && npm run build`, Start Command `npm start`, and `GEMINI_API_KEY` in the environment. `postinstall` also runs the build, so a plain `npm install` creates `dist/`; without any build, `dist/index.html` is missing and pages return 500.

`.github/workflows/ci.yml` runs lint, typecheck, tests, and build on every push/PR to `main`. On `main`, the deploy job triggers `DEPLOY_HOOK_URL` if set; otherwise it warns and skips.

### Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For extraction | — | Server-side Gemini key; never sent to the browser. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Model used for workload extraction. |
| `PORT` | No | `6767` | Node server port. |
| `CORS_ORIGIN` | No | — | Optional API CORS origin. |
| `EXTRACT_DEVICE_LIMIT` / `EXTRACT_IP_LIMIT` | No | `10` / `30` | Extraction requests per window per device/IP. |
| `EXTRACT_WINDOW_MS` / `EXTRACT_TIMEOUT_MS` | No | `3600000` / `20000` | Rate-limit window and Gemini timeout. |

## Decisions

1. **Deterministic pricing, not LLM math.** Rates and rules live in versioned code so every report is reproducible and testable. Trade-off: prices need maintenance and depend on confirmed inputs.
2. **Cheapest model across all providers.** Same provider is only a cost tie-breaker; a provider-loyalty rule hid an 82% cheaper option. Trade-off: recommendations may require migration, so the report shows model, tier, pricing date, and math.
3. **Stateless URL share links instead of accounts.** Workloads are encoded in `/report?w=...` with one shared Zod codec, so nothing is stored and previews regenerate on demand. Trade-off: links are long, cannot be revoked, and expose line names.
4. **Small Node server + Vercel functions.** Only social metadata needs server rendering, and `/api/*` must keep the key server-side. Trade-off: production needs a Node runtime, not a static bucket.
5. **Per-line quality floors with the current tier always eligible.** Each line chooses its own floor, and below-floor models are compared with same-tier rivals. Trade-off: more inputs and editorial tier judgment.

## Docs

[Architecture](./ARCHITECTURE.md) · [Prompts](./PROMPTS.md) · [Pricing sources](./PRICING_SOURCES.md) · [Model tiers](./MODEL_TIERS.md) · [Tests](./TESTS.md) · [Build log](./BUILD_LOG.md) · [Retro](./RETRO.md) · [Customer conversations](./CUSTOMER_CONVERSATIONS.md) · [GTM](./GTM.md) · [Unit economics](./UNIT_ECONOMICS.md) · [Metrics](./METRICS.md) · [Landing copy](./LANDING_COPY.md) · [App notes](./prudentia/README.md)
