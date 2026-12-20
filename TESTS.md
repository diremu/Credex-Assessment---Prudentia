# Tests

Vitest tests run in Node with no network or live Gemini calls.

## Run

From `prudentia/`:

```bash
npm ci
npm run test          # all 40 tests, 5 files
npm run typecheck
npm run lint
npm run build
```

Single file or test:

```bash
npx vitest run server/costEngine.test.mjs
npx vitest run -t "stacks prompt caching and batch pricing"
```

Watch: `npx vitest server/costEngine.test.mjs`. CI runs lint, typecheck, test, and build on every push/PR to `main`.

## Status

**40 tests across 5 files, all passing.** Required coverage: 5 cost-engine tests (one proving levers are not double-counted) and 2 tests validating LLM output.

## Every test

### `server/costEngine.test.mjs` — 17

**Cost engine (5):**

- **cost engine** `prices every listed catalog model and no orphaned rates` — every catalog model has a rate and every rate belongs to a model.
- **cost engine** `applies request-size thresholds with the documented boundary rules` — strict `>` for OpenAI/Anthropic, inclusive `>=` for xAI; long-context applies to all tokens.
- **cost engine** `reports a deterministic baseline and picks the cheapest model on the quality floor` — exact baseline/optimized totals and chosen mid-tier model.
- **cost engine** `stacks prompt caching and batch pricing on the downgraded model without double counting` — levers apply in order; exact amounts sum to savings.
- **cost engine** `compares same-tier alternatives when the current model sits below the requested floor` — below-floor small model is compared with same-tier rivals.

Other engine/API tests:

- `does not stack Groq batch pricing on top of prompt caching` — Groq batch replaces caching.
- `prices xAI long-context requests at the higher rate for all tokens`.
- `uses DeepSeek peak rates and marks batch pricing unavailable`.
- `picks the cheapest flagship across providers when frontier quality is required` — e.g. GPT-6.3 Astra → Groq GPT-OSS 120B.
- `never recommends a model outside the quality floor`.
- `keeps unpriced custom models out of totals and explains why`.
- `handles zero-volume lines without dividing by zero`.
- `is deterministic for identical input`.
- `normalizes optional strings, rounds numbers, and clamps percentages`.
- `rejects malformed and out-of-range payloads`.
- `POST /api/report returns a deterministic cost report and does not require a Gemini key`.
- `POST /api/report returns structured 400 errors for invalid payloads and 405 for wrong methods`.

Expected recommendations pinned by tests: `gpt-6.3-astra` + `good_enough` → Mistral 5 Flash; `gpt-6.3-astra` + `must_stay_frontier` → Groq GPT-OSS 120B; `claude-haiku-5-5` + `good_enough` → Groq Llama 3.1 8B; `claude-opus-5-5` + `must_stay_frontier` → Groq GPT-OSS 120B.

### `server/reportMeta.test.mjs` — 7

- `decodes tokens produced by the browser codec and rejects malformed ones`
- `renders deterministic totals, top lever, and absolute social tags`
- `describes reports whose models have no deterministic price`
- `escapes HTML in URLs and leaves no raw ampersands in attributes`
- `includes absolute image metadata on default pages`
- `marks invalid share links as noindex with a clear title`
- `replaces only the marker block in the built HTML`

### `src/lib/gemini.test.ts` — 7 (LLM output validation)

- **LLM output** `normalizes counts and marks every field as inferred` — parses realistic Gemini JSON, rounds numbers, flags fields for review.
- **LLM output** `maps unlisted models to other with the original model name` — unknown model becomes `other` + `customModel`.
- `clamps percentages into the 0-100 range`
- `rejects malformed, empty, or out-of-catalog responses`
- `sends the description and device ID to the backend and returns parsed lines`
- `maps backend 429 and 503 responses to friendly errors`
- `rejects an empty description before calling the backend`

### `src/lib/report.test.ts` — 7

- `round-trips workload lines, including unicode names`
- `rejects malformed, tampered, or unsupported share payloads`
- `distinguishes a missing share param from an invalid one`
- `builds an absolute report URL with the encoded workload`
- `posts workload lines to the backend and validates the response`
- `surfaces server validation messages and malformed responses`
- `rethrows abort errors so stale requests can be ignored`

### `src/lib/deviceId.test.ts` — 2

- `generates once and stays stable for the same storage`
- `falls back to a deterministic device fingerprint when storage is blocked`

## Not covered

No React/browser E2E tests, live Gemini calls, load/concurrency tests, or visual regression tests. Next: a Playwright smoke test for describe → review → report → share and a live shared-link preview check.
