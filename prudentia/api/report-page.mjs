import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { decodeShareLines } from '../shared/share.mjs'
import { buildReport } from '../server/costEngine.mjs'
import {
  applyMeta,
  buildDefaultMeta,
  buildInvalidShareMeta,
  buildReportMeta,
} from '../server/reportMeta.mjs'

const indexHtmlPath = fileURLToPath(new URL('../dist/index.html', import.meta.url))
let indexHtmlPromise = null

function loadIndexHtml() {
  if (!indexHtmlPromise) {
    indexHtmlPromise = readFile(indexHtmlPath, 'utf8').catch((error) => {
      indexHtmlPromise = null
      throw error
    })
  }
  return indexHtmlPromise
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

export default async function reportPage(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.setHeader('Allow', 'GET, HEAD')
    res.end('Method not allowed')
    return
  }

  const url = new URL(req.url ?? '/report', 'http://localhost')
  const origin = getRequestOrigin(req)
  const search = url.search
  const pageUrl = `${origin ?? ''}/report${search}`
  const imageUrl = origin ? `${origin}/og-image.png` : ''

  let tags
  if (!origin) {
    tags = null
  } else if (!url.searchParams.has('w')) {
    tags = buildDefaultMeta({ pageUrl, imageUrl })
  } else {
    const token = url.searchParams.get('w')
    const report = token ? buildReportFromToken(token) : null
    tags = report
      ? buildReportMeta({ report, pageUrl, imageUrl })
      : buildInvalidShareMeta({ pageUrl, imageUrl })
  }

  const html = await loadIndexHtml()
  const body = Buffer.from(tags ? applyMeta(html, tags) : html, 'utf8')

  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  res.setHeader('Content-Length', body.length)
  res.end(req.method === 'HEAD' ? undefined : body)
}
