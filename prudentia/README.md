# Prudentia

## Running locally

1. Copy the environment template and add your Gemini key:
   ```bash
   cp server/.env.example .env
   # then set GEMINI_API_KEY in .env
   ```
   The template lives in `server/.env.example`; Vite loads `.env` from the
   `prudentia/` project root. Keep `.env` out of git.
2. Install dependencies and start the app:
   ```bash
   npm install
   npm run dev
   ```

The Vite dev server (default <http://localhost:5173>) mounts the API in-process:

- `GET /api/catalog` — provider/model catalog and selectable options.
- `POST /api/extract` — converts a plain-English workload into catalog-shaped lines using Gemini. The key stays server-side; the frontend never receives it. Extraction is rate limited per `X-Device-Id` (falling back to IP) and per IP.
- `POST /api/report` — runs the deterministic cost engine and returns totals, levers, and per-line results.

Pricing rates live in `server/pricing.mjs` and are never computed by the LLM.
See [../PRICING_SOURCES.md](../PRICING_SOURCES.md) and
[../MODEL_TIERS.md](../MODEL_TIERS.md) for sources and tier rules.

## Production

```bash
npm run build
GEMINI_API_KEY=... npm start
```

`npm start` runs the small Node server in `server/index.mjs`, which serves the
built `dist` folder, SPA routes such as `/report`, and the same `/api/catalog`,
`/api/extract`, and `/api/report` endpoints. Set `PORT` to change the port
(default `6767`). Use a process manager or your host's Node runtime.
Environment variables are read from the process environment at startup (for
example `GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `PORT`,
`EXTRACT_DEVICE_LIMIT`, `EXTRACT_IP_LIMIT`, `EXTRACT_WINDOW_MS`,
`EXTRACT_TIMEOUT_MS` (default `20000`), and optional `CORS_ORIGIN`).

## Hosted deployment (Vercel)

`vercel.json` configures Vite static output plus Node functions in `api/`:
`api/catalog.mjs`, `api/extract.mjs`, `api/report.mjs`, and
`api/report-page.mjs` (rewritten from `/report`, includes `dist/index.html`,
and injects the same per-report OG/Twitter tags as the Node server). Deploy with
`npx vercel --prod` or connect the repository in Vercel. Set `GEMINI_API_KEY`
in the Vercel project's Production environment.

Preview metadata comes from `server/reportMeta.mjs`; `index.html` contains the
`prudentia:meta` marker block that the server/function replaces for `/report`.
Invalid share tokens return `noindex`. See [`../ARCHITECTURE.md`](../ARCHITECTURE.md)
for the deployment and scaling details.

## Frontend template notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
