# Architecture

## The big picture

```
 Browser (React SPA)
   /            landing
   /optimize    describe + review
   /report      report + share
        │
        ├── GET  /api/catalog ─────────────┐
        ├── POST /api/extract ─────────────┤
        └── POST /api/report ──────────────┤
                                           ▼
                                  Node HTTP server
                                  ├─ extractHandler ──► Gemini API (extraction only)
                                  ├─ costEngine ──────► pricing.mjs + catalog.mjs
                                  ├─ reportMeta ──────► dist/index.html (OG/Twitter)
                                  └─ static files ────► dist/
                                           ▲
                                  shared/share.mjs (URL codec)

 Crawler ──GET /report?w=…──► Node server ──decode token──► costEngine ──► HTML with preview tags
```

- **React + Vite + TypeScript** owns the UI: landing, workload intake/review, and the report.
- **Node HTTP server** (`server/index.mjs`) serves the API, `dist/`, and SPA routes. No framework, no database.
- **Gemini only structures the input.** The key stays server-side; the LLM never calculates prices.
- **Every dollar is deterministic.** `costEngine.mjs` prices the workload from the versioned table in `pricing.mjs`.
- **Shared reports are self-contained.** The workload lives in the URL, so there is no report storage or account system.

## Data flow: plain English → report

1. `/optimize` sends the description to `POST /api/extract`.
2. `server/extractHandler.mjs` checks length/body size and rate limits, then calls Gemini with the exact provider/model IDs and required JSON shape.
3. `src/lib/gemini.ts` re-validates the reply, clamps percentages, maps unknown models to `other` + `customModel`, and marks every field as inferred.
4. The user reviews or edits lines. Manual entry produces the same line shape, so both paths converge.
5. `/report` posts the lines to `POST /api/report`.
6. `validateReportPayload()` normalizes the input; `buildReport()` picks the cheapest eligible model per line, applies the three levers in order, and returns totals plus line breakdowns.
7. Sharing encodes the workload into `/report?w=<token>`. A crawler hitting that URL gets the same report rendered as server-injected preview tags.

## Data model

| Model | Fields |
| --- | --- |
| Workload line | name, provider, model, customModel, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityRequirement, repeatedPrefixShare, batchEligibleShare |
| Catalog | providers[] (models[]), taskTypes[], qualityRequirements[], defaults |
| Pricing rate | provider, model, tier, input/output/cachedInput per 1M, optional contextPricing, batchMultiplier, batchStacksWithCache, source, note |
| Report | pricingAsOf, currency, totals, aggregate levers[], lines[] (current/recommended model, costs, levers, inputs) |
| Share token | `v:1`, compact lines (`n,p,m,c,r,i,o,t,q,x,b`), base64url |

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/catalog` | Providers, models, task types, quality options, defaults |
| `POST /api/extract` | Plain-English description → validated workload lines via Gemini; rate limited per device/IP |
| `POST /api/report` | Workload lines → deterministic cost report; no Gemini key required |
| `GET /report?w=<token>` | SPA report shell with per-report social metadata |
| `GET /*` | Static `dist/` assets; unknown paths fall back to `index.html` |

## Cost engine

The engine answers: **what is the cheapest model that still clears this line's quality floor, and what do caching and batch pricing save on top?**

```
quality floor + current model's tier
              │
              ▼
   cheapest eligible rate across all providers
              │  (same provider is only a tie-breaker)
              ▼
 model downgrade → prompt caching → batch pricing
```

| Requirement | Eligible tiers |
| --- | --- |
| `must_stay_frontier` | flagship |
| `good_enough` | flagship, mid |
| `cheapest_that_works` | flagship, mid, small |

- The current model's tier is always added, so a line already below the floor can still be compared with same-tier rivals.
- Monthly cost = `requests × (input tokens × input rate + output tokens × output rate) / 1,000,000`.
- Ties prefer the current provider, then the higher tier, then catalog order. If nothing is cheaper, keep the current model.
- Levers are applied in order and each is priced on the previous result: model downgrade, prompt caching (`repeatedPrefixShare`), batch pricing (`batchEligibleShare`).
- `batchStacksWithCache: false` (currently Groq) makes batch replace caching instead of stacking on it. DeepSeek has no batch lever.
- Unpriced custom models are excluded from totals and flagged with a `pricingNote`.

## Share links and previews

- `shared/share.mjs` is the single codec used by browser and server: base64url JSON, 1–100 lines, 64 KB cap, Zod validation.
- Invalid or tampered tokens return `null`; the client shows a recovery state and the server emits `noindex`.
- `index.html` contains `<!--prudentia:meta:start--> … <!--prudentia:meta:end-->`.
- Production `server/index.mjs` replaces that block with title, description, canonical, Open Graph, and Twitter tags.
- Valid report → savings title/description with totals, provider list, top lever, pricing date.
- Invalid token → “Invalid report link” + `noindex`. No token → default metadata.
- Absolute URLs come from `X-Forwarded-Host`/`Host` and `X-Forwarded-Proto`; values are escaped.
- `public/og-image.png` is a static 1200×630 card; only the text is per report.

## Frontend

- `src/pages/Optimize.tsx` handles description, extraction, manual entry, and inferred-field review.
- `src/store/workloadStore.ts` persists the draft in `localStorage`; editing a field clears its “Inferred” badge.
- `src/store/catalogStore.ts` loads `/api/catalog` once and shares a pending request.
- `src/lib/gemini.ts` validates extraction responses and maps unknown models to `other` + `customModel`.
- `src/lib/report.ts` fetches reports and owns share URL helpers; it re-exports the shared codec.
- `src/pages/Report.tsx` prices the draft or a shared workload, handles sharing, and updates the tab title.

## Security and deployment

- Gemini key: server environment only. No user accounts, database, or stored reports.
- Extraction is rate limited in memory per device/IP; limits reset on restart and are per process.
- Share tokens are schema-limited and HTML output is escaped; static serving rejects path traversal.
- Run `npm run build`, then `npm start` as a Node process. A static-only host breaks `/api/*` and previews.
- Env: `GEMINI_API_KEY`, optional `GEMINI_MODEL`, `PORT`, `CORS_ORIGIN`, and extraction limits.

## Where to hook in

- **New model:** add it to `server/catalog.mjs` and `server/pricing.mjs`; the parity test will fail until both match.
- **New pricing rule:** add fields to the rate card, handle them in `costEngine.mjs`, and add an exact-number test.
- **New lever:** extend `LEVER_DEFINITIONS`, `buildPricedLine`, the report schema, and the report UI.
- **Preview copy:** `server/reportMeta.mjs`.
- **New page:** add a route in `src/App.tsx`; the production server already falls back to `index.html`.

## Known limits

List prices only; no taxes or negotiated discounts. Long-context pricing uses average input tokens. DeepSeek off-peak savings are documented but not applied. Rate limiting is per process. The OG image isn't dynamic across reports. No auth, saved reports, or analytics yet.
