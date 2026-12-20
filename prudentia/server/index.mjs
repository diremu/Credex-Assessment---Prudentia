import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { decodeShareLines } from '../shared/share.mjs'
import { buildReport } from './costEngine.mjs'
import { createExtractHandler } from './extractHandler.mjs'
import {
  applyMeta,
  buildDefaultMeta,
  buildInvalidShareMeta,
  buildReportMeta,
} from './reportMeta.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const distDir = join(root, 'dist')
const indexHtmlPath = join(distDir, 'index.html')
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

let indexHtmlPromise = null

try {
  await stat(indexHtmlPath)
} catch {
  console.warn(`Missing ${indexHtmlPath}. Run "npm run build" before "npm start".`)
}

function loadIndexHtml() {
  if (!indexHtmlPromise) {
    indexHtmlPromise = readFile(indexHtmlPath, 'utf8').catch((error) => {
      indexHtmlPromise = null
      throw error
    })
  }
  return indexHtmlPromise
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

function firstHeaderValue(value) {
  if (Array.isArray(value)) return firstHeaderValue(value[0])
  return typeof value === 'string' ? value.split(',')[0].trim() : ''
}

function getRequestOrigin(req) {
  const host =
    firstHeaderValue(req.headers['x-forwarded-host']) || firstHeaderValue(req.headers.host)
  if (!/^[a-z0-9.\-:[\]]+$/i.test(host)) return null
  const forwardedProto = firstHeaderValue(req.headers['x-forwarded-proto']).toLowerCase()
  const protocol = forwardedProto === 'https' ? 'https' : 'http'
  return `${protocol}://${host}`
}

function buildReportFromToken(token) {
  const lines = decodeShareLines(token)
  if (!lines) return null
  try {
    return buildReport(lines)
  } catch {
    return null
  }
}

function buildMetaForRequest(req, url) {
  const origin = getRequestOrigin(req)
  if (!origin) return null

  const pageUrl = `${origin}${req.url ?? url.pathname}`
  const imageUrl = `${origin}/og-image.png`

  if (url.pathname === '/report' || url.pathname === '/report/') {
    const token = url.searchParams.get('w')
    if (token === null) return buildDefaultMeta({ pageUrl, imageUrl })
    const report = buildReportFromToken(token)
    return report
      ? buildReportMeta({ report, pageUrl, imageUrl })
      : buildInvalidShareMeta({ pageUrl, imageUrl })
  }

  return buildDefaultMeta({ pageUrl, imageUrl })
}

async function serveIndexHtml(req, res, url, method) {
  const html = await loadIndexHtml()
  const tags = buildMetaForRequest(req, url)
  const body = Buffer.from(tags ? applyMeta(html, tags) : html, 'utf8')

  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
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

    if (requestedPath === indexHtmlPath) {
      await serveIndexHtml(req, res, url, req.method)
      return
    }

    try {
      await serveFile(res, requestedPath, req.method)
    } catch {
      await serveIndexHtml(req, res, url, req.method)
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
