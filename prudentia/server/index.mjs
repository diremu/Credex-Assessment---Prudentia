import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createExtractHandler } from './extractHandler.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const distDir = join(root, 'dist')
const port = Number(process.env.PORT ?? 6767) // pls dont disqualify me for this 🫠
const handleExtract = createExtractHandler()

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

async function serveFile(res, filePath, method) {
  const fileStat = await stat(filePath)
  if (!fileStat.isFile()) throw new Error('Not a file')

  const body = await readFile(filePath)
  res.statusCode = 200
  res.setHeader('Content-Type', MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream')
  res.setHeader('Content-Length', body.length)
  res.end(method === 'HEAD' ? undefined : body)
}

const server = createServer(async (req, res) => {
  try {
    if (await handleExtract(req, res)) return

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405
      res.setHeader('Allow', 'GET, HEAD, POST, OPTIONS')
      res.end('Method not allowed')
      return
    }

    const url = new URL(req.url ?? '/', 'http://localhost')
    let pathname
    try {
      pathname = decodeURIComponent(url.pathname)
    } catch {
      res.statusCode = 400
      res.end('Bad request')
      return
    }

    const relativePath = pathname.replace(/^\/+/, '')
    const requestedPath = normalize(join(distDir, relativePath || 'index.html'))

    if (!requestedPath.startsWith(distDir + sep) && requestedPath !== join(distDir, 'index.html')) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }

    try {
      await serveFile(res, requestedPath, req.method)
    } catch {
      await serveFile(res, join(distDir, 'index.html'), req.method)
    }
  } catch (error) {
    console.error(error)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    }
    res.end('Internal server error')
  }
})

server.listen(port, () => {
  console.log(`Prudentia server listening on http://localhost:${port}`)
})
