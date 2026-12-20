# Tests

Prudentia uses [Vitest](https://vitest.dev/) for unit and integration-style tests.
The suite runs in Node, not in a browser, and does not call the real Gemini API.

## How to run

From `prudentia/`:

```bash
npm ci                # once
npm run test          # run all 40 tests across 5 files
npm run typecheck     # tsc -b
npm run lint          # eslint .
npm run build         # typecheck + production build
```

Run a single file or test:

```bash
npx vitest run server/costEngine.test.mjs
npx vitest run -t "stacks prompt caching and batch pricing"
```

Watch mode:

```bash
npx vitest server/costEngine.test.mjs
```

CI runs the same `lint`, `typecheck`, `test`, and `build` commands on every push
and pull request to `main` (`.github/workflows/ci.yml`).

## Current status

**40 tests across 5 files, all passing.**

| File | Tests | Coverage |
| --- | ---: | --- |
| `server/costEngine.test.mjs` | 17 | Pricing table integrity, cost math, enoughness of levers without double counting, model-selection policy, payload validation, `POST /api/report` |
| `server/reportMeta.test.mjs` | 7 | Share-token decoding, per-report preview tags, default/invalid metadata, marker replacement |
| `src/lib/gemini.test.ts` | 7 | LLM extraction output parsing, model normalization, error mapping, request shape |
| `src/lib/report.test.ts` | 7 | Share-link round trips, tamper rejection, report fetching, abort handling |
| `src/lib/deviceId.test.ts` | 2 | Stable device IDs and storage-blocked fallback |

## Every test

### `server/costEngine.test.mjs` — 17 tests

The five required cost-engine tests are marked **cost engine**; the fourth one
also proves levers are not double-counted.

| # | Test | What it verifies |
| ---: | --- | --- |
| 1 | `prices every listed catalog model and no orphaned rates` | Every catalog model (except `other`) has a rate and every rate belongs to a catalog model. |
| 2 | `applies request-size thresholds with the documented boundary rules` | OpenAI/Anthropic use strict `>` thresholds, xAI uses inclusive `>=`, and long-context pricing applies to all tokens. |
| 3 | **cost engine** — `reports a deterministic baseline and picks the cheapest model on the quality floor` | Exact baseline and optimized totals plus the chosen mid-tier model for a known workload. |
| 4 | **cost engine** — `stacks prompt caching and batch pricing on the downgraded model without double counting` | Model downgrade, caching, and batch are applied in order to the same workload; exact lever amounts sum to total savings and never overlap. |
| 5 | **cost engine** — `compares same-tier alternatives when the current model sits below the requested floor` | A small current model on `good_enough` is compared with other small models instead of being kept automatically. |
| 6 | **cost engine** — `does not stack Groq batch pricing on top of prompt caching` | Groq's batch rule replaces the caching discount instead of multiplying both. |
| 7 | **cost engine** — `prices xAI long-context requests at the higher rate for all tokens` | xAI requests at or above 200k prompt tokens use long-context rates for input and output. |
| 8 | `uses DeepSeek peak rates and marks batch pricing unavailable` | DeepSeek reports peak rates and applies no batch multiplier. |
| 9 | `picks the cheapest flagship across providers when frontier quality is required` | `must_stay_frontier` picks the cheapest flagship globally (e.g. GPT-6.3 Astra → Groq GPT-OSS 120B). |
| 10 | `never recommends a model outside the quality floor` | A frontier line never gets a mid/small recommendation; cheapest-that-works can use any listed tier. |
| 11 | `keeps unpriced custom models out of totals and explains why` | `other`/custom models are excluded from dollar totals and carry a pricing note. |
| 12 | `handles zero-volume lines without dividing by zero` | Zero requests produce $0 totals and no NaN/Infinity. |
| 13 | `is deterministic for identical input` | Two identical calls return deeply equal reports. |
| 14 | `normalizes optional strings, rounds numbers, and clamps percentages` | Payload validation trims/defaults strings, rounds request/token counts, and clamps shares to 0–100. |
| 15 | `rejects malformed and out-of-range payloads` | Missing lines, unknown quality requirements, bad types, and out-of-range counts throw structured validation errors. |
| 16 | `POST /api/report returns a deterministic cost report and does not require a Gemini key` | A real local HTTP server returns 200 with the expected report using no Gemini env key. |
| 17 | `POST /api/report returns structured 400 errors for invalid payloads and 405 for wrong methods` | Invalid JSON/body shapes return `{ error: { code, message } }`; wrong HTTP methods return 405. |

### `server/reportMeta.test.mjs` — 7 tests

| # | Test | What it verifies |
| ---: | --- | --- |
| 1 | `decodes tokens produced by the browser codec and rejects malformed ones` | Server decodes share tokens from `shared/share.mjs` and returns `null` on tampered/unsupported tokens. |
| 2 | `renders deterministic totals, top lever, and absolute social tags` | Per-report title/description include totals, providers, top lever, and pricing date; OG/Twitter/canonical URLs are absolute. |
| 3 | `describes reports whose models have no deterministic price` | Reports with only unpriced custom models get a sensible generic description. |
| 4 | `escapes HTML in URLs and leaves no raw ampersands in attributes` | Query parameters and host values are HTML-escaped in meta tags. |
| 5 | `includes absolute image metadata on default pages` | The default `/report` shell gets `og:image`, dimensions, and Twitter card tags. |
| 6 | `marks invalid share links as noindex with a clear title` | Corrupt tokens render an "Invalid report link" title and `noindex`. |
| 7 | `replaces only the marker block in the built HTML` | `applyMeta()` swaps the marker block and leaves the rest of `dist/index.html` intact. |

### `src/lib/gemini.test.ts` — 7 tests (LLM output validation)

The two tests marked **LLM output** satisfy the requirement to validate LLM
output; the other tests protect the extraction client around them.

| # | Test | What it verifies |
| ---: | --- | --- |
| 1 | **LLM output** — `normalizes counts and marks every field as inferred` | Parses a realistic Gemini JSON reply, rounds numeric fields, and marks all fields as inferred for review. |
| 2 | **LLM output** — `maps unlisted models to other with the original model name` | An invented/unknown model ID becomes `model: "other"` with the original name preserved in `customModel`. |
| 3 | `clamps percentages into the 0-100 range` | Out-of-range `repeatedPrefixShare`/`batchEligibleShare` values are clamped. |
| 4 | `rejects malformed, empty, or out-of-catalog responses` | Invalid JSON, empty line arrays, and unknown providers/task/quality IDs are rejected with typed errors. |
| 5 | `sends the description and device ID to the backend and returns parsed lines` | `extractWorkloadLines()` POSTs `{ text }` with `X-Device-Id` and parses the backend response. |
| 6 | `maps backend 429 and 503 responses to friendly errors` | Rate-limit and unconfigured-service responses surface clear, non-technical messages. |
| 7 | `rejects an empty description before calling the backend` | Blank input fails fast without a network request. |

### `src/lib/report.test.ts` — 7 tests

| # | Test | What it verifies |
| ---: | --- | --- |
| 1 | `round-trips workload lines, including unicode names` | Browser codec encodes and decodes workload lines losslessly. |
| 2 | `rejects malformed, tampered, or unsupported share payloads` | Invalid versions, altered tokens, and out-of-range payloads return `null`. |
| 3 | `distinguishes a missing share param from an invalid one` | No `w` param returns `undefined`; a bad `w` returns `null`. |
| 4 | `builds an absolute report URL with the encoded workload` | `buildShareUrl()` produces an absolute `/report?w=...` URL. |
| 5 | `posts workload lines to the backend and validates the response` | `fetchReport()` sends `{ lines }` and validates the returned report shape. |
| 6 | `surfaces server validation messages and malformed responses` | Structured API errors and invalid response bodies become readable `ReportError`s. |
| 7 | `rethrows abort errors so stale requests can be ignored` | Aborted fetches propagate `AbortError` so stale results are dropped. |

### `src/lib/deviceId.test.ts` — 2 tests

| # | Test | What it verifies |
| ---: | --- | --- |
| 1 | `generates once and stays stable for the same storage` | The device ID is generated once and reused under `prudentia-device-id-v1`. |
| 2 | `falls back to a deterministic device fingerprint when storage is blocked` | When `localStorage` throws, a stable fingerprint is derived instead of failing. |

## What the suite protects

- **Pricing integrity:** catalog/rate parity and threshold boundary rules catch
  missing prices and off-by-one long-context cliffs.
- **No double counting:** the lever test asserts exact dollar totals for model
  downgrade, caching, and batch on the same line, and Groq's replacement rule
  is covered separately.
- **Model-selection policy:** regression tests cover cross-provider cheapest
  selection, below-floor same-tier comparison, frontier-only floors, and
  unpriced custom models. Concrete expectations:

  | Workload | Expected recommendation |
  | --- | --- |
  | `openai:gpt-6.3-astra`, `good_enough` | `mistral:mistral-5-flash` (mid) |
  | `openai:gpt-6.3-astra`, `must_stay_frontier` | `groq:openai/gpt-oss-120b` (flagship) |
  | `anthropic:claude-haiku-5-5`, `good_enough` | `groq:llama-3.1-8b-instant` (small) |
  | `anthropic:claude-opus-5-5`, `must_stay_frontier` | `groq:openai/gpt-oss-120b` (flagship) |

- **LLM output validation:** parsing tests reject malformed/out-of-catalog
  replies, map unknown models to `other`, clamp percentages, and mark inferred
  fields.
- **Share and preview safety:** tokens are rejected when malformed, URLs are
  HTML-escaped, invalid links get `noindex`, and the server decodes tokens
  produced by the browser codec.

## What is not covered

- No React component rendering tests and no browser end-to-end tests
  (Playwright/Cypress).
- No live Gemini API calls; the extraction client is tested with injected
  `fetch` implementations.
- No live crawler-preview test in CI; preview tags are tested as strings and
  the production server was checked manually with a local request.
- No load or concurrency tests for the rate limiter.
- No visual regression test for the OG image.

Next tests to add before a production launch: a Playwright smoke test for
describe → review → report → share, a live-URL check that fetches a shared link
and asserts injected preview tags, rate-limit window/concurrency tests, and a
crawler-preview check on the deployed domain.

## Test design notes

- **Exact numbers over loose assertions.** A test that only checks
  `savings > 0` would have missed the cross-provider selection bug. The suite
  asserts specific models and exact dollar totals.
- **Regression tests encode user-visible policy.** Model-selection tests
  describe what the product promises, not just what the code happens to do.
- **Pure functions are easy to test.** `buildReport`, `validateReportPayload`,
  and `reportMeta` take plain data and return plain data. HTTP tests wrap only
  the boundary.
- **No network in unit tests.** Gemini is injected or mocked; the report
  endpoint uses a local server on an ephemeral port.

## Adding a test

1. Put server logic tests next to the module: `server/*.test.mjs`.
2. Put client library tests next to the module: `src/lib/*.test.ts`.
3. Prefer a small, explicit fixture over shared mutable state.
4. If a bug is user-visible, add a regression test that names the behavior.
5. Run `npm run test`, `npm run typecheck`, and `npm run lint` before shipping.
