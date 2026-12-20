import { createExtractHandler } from '../server/extractHandler.mjs'

const handler = createExtractHandler()

export default async function catalog(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  req.url = `/api/catalog${url.search}`
  return handler(req, res)
}
