# Prudentia app

Frontend (React + Vite + TypeScript) and Node API for [Prudentia](../README.md).

## Run locally

1. `cp server/.env.example .env` and set `GEMINI_API_KEY` (only needed for plain-English extraction).
2. `npm install && npm run dev` → <http://localhost:5173>.

Vite mounts the API in-process:

- `GET /api/catalog` — providers, models, task types, quality options.
- `POST /api/extract` — plain-English workload → catalog-shaped lines via Gemini. Rate limited per `X-Device-Id`/IP.
- `POST /api/report` — deterministic cost engine. No Gemini call.

Pricing lives in `server/pricing.mjs`; sources and tiers are in [`../PRICING_SOURCES.md`](../PRICING_SOURCES.md) and [`../MODEL_TIERS.md`](../MODEL_TIERS.md).

## Production

```bash
npm run build
GEMINI_API_KEY=... npm start   # PORT defaults to 6767
```

`server/index.mjs` serves `dist/`, SPA routes (including `/report`), and the same `/api/*` endpoints, and injects per-report Open Graph/Twitter tags from `server/reportMeta.mjs` into the `prudentia:meta` block in `index.html`. Invalid share tokens return `noindex`.

## Vercel

`vercel.json` deploys `dist/` plus Node functions in `api/` (`catalog`, `extract`, `report`, `report-page`). Deploy with `npx vercel --prod` or connect the repo; set `GEMINI_API_KEY` in Production.

## Checks

From this folder: `npm run lint`, `npm run typecheck`, `npm run test` (40 tests), `npm run build`. See [`../TESTS.md`](../TESTS.md). Environment variables are listed in [`../README.md`](../README.md#environment-variables).
