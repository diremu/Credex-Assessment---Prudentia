import { z } from 'zod'

const modelOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  desc: z.string(),
})

const providerSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  models: z.array(modelOptionSchema).min(1),
})

const optionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
})

const catalogSchema = z.object({
  providers: z.array(providerSchema).min(1),
  taskTypes: z.array(optionSchema).min(1),
  qualityRequirements: z.array(optionSchema).min(1),
  defaults: z.object({
    name: z.string().min(1),
    provider: z.string().min(1),
    model: z.string().min(1),
    requestsPerMonth: z.number().nonnegative(),
    avgInputTokens: z.number().nonnegative(),
    avgOutputTokens: z.number().nonnegative(),
    taskType: z.string().min(1),
    qualityRequirement: z.string().min(1),
    repeatedPrefixShare: z.number(),
    batchEligibleShare: z.number(),
  }),
})

export type CatalogModelOption = z.infer<typeof modelOptionSchema>
export type CatalogProvider = z.infer<typeof providerSchema>
export type CatalogOption = z.infer<typeof optionSchema>
export type Catalog = z.infer<typeof catalogSchema>

export async function fetchCatalog(fetchImpl: typeof fetch = fetch): Promise<Catalog> {
  let response: Response
  try {
    response = await fetchImpl('/api/catalog')
  } catch {
    throw new Error('Could not reach the catalog service. Check your connection and try again.')
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as { error?: { message?: unknown } }).error?.message === 'string'
        ? (payload as { error: { message: string } }).error.message
        : `Catalog request failed with status ${response.status}.`
    throw new Error(message)
  }

  const parsed = catalogSchema.safeParse(payload)
  if (!parsed.success) {
    throw new Error('The catalog service returned data in an unexpected shape.')
  }

  return parsed.data
}
