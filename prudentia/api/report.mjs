import { createExtractHandler } from '../server/extractHandler.mjs'

const handler = createExtractHandler()

export default async function report(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  req.url = `/api/report${url.search}`
  return handler(req, res)
}
