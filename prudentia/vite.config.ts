import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createExtractHandler } from './server/extractHandler.mjs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const handleExtract = createExtractHandler({
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL,
    deviceLimit: env.EXTRACT_DEVICE_LIMIT ? Number(env.EXTRACT_DEVICE_LIMIT) : undefined,
    ipLimit: env.EXTRACT_IP_LIMIT ? Number(env.EXTRACT_IP_LIMIT) : undefined,
    windowMs: env.EXTRACT_WINDOW_MS ? Number(env.EXTRACT_WINDOW_MS) : undefined,
    corsOrigin: env.CORS_ORIGIN,
  })

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'prudentia-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            try {
              const handled = await handleExtract(req, res)
              if (!handled) next()
            } catch (error) {
              next(error)
            }
          })
        },
      },
    ],
  }
})
