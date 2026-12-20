import { createExtractHandler } from '../server/extractHandler.mjs'

const handler = createExtractHandler()

export default async function extract(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  req.url = `/api/extract${url.search}`
  return handler(req, res)
}
