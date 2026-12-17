import type { IncomingMessage, ServerResponse } from 'node:http'

export interface ExtractHandlerOptions {
  apiKey?: string
  model?: string
  deviceLimit?: number
  ipLimit?: number
  windowMs?: number
  fetchImpl?: typeof fetch
  now?: () => number
  corsOrigin?: string
}

export type ExtractHandler = (
  req: IncomingMessage,
  res: ServerResponse,
) => Promise<boolean>

export function createExtractHandler(options?: ExtractHandlerOptions): ExtractHandler
