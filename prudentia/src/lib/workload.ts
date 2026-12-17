import type { Catalog } from './catalog'

export type ProviderId = string

export type TaskType = string

export type QualityRequirement = string

export type WorkloadField =
  | 'name'
  | 'provider'
  | 'model'
  | 'requestsPerMonth'
  | 'avgInputTokens'
  | 'avgOutputTokens'
  | 'taskType'
  | 'qualityRequirement'
  | 'repeatedPrefixShare'
  | 'batchEligibleShare'

export const ALL_WORKLOAD_FIELDS: WorkloadField[] = [
  'name',
  'provider',
  'model',
  'requestsPerMonth',
  'avgInputTokens',
  'avgOutputTokens',
  'taskType',
  'qualityRequirement',
  'repeatedPrefixShare',
  'batchEligibleShare',
]

export interface WorkloadLine {
  id: string
  name: string
  provider: ProviderId
  model: string
  customModel?: string
  requestsPerMonth: number
  avgInputTokens: number
  avgOutputTokens: number
  taskType: TaskType
  qualityRequirement: QualityRequirement
  repeatedPrefixShare: number
  batchEligibleShare: number
  inferredFields: WorkloadField[]
}

export function createWorkloadLine(
  catalog: Catalog,
  overrides: Partial<WorkloadLine> = {},
): WorkloadLine {
  const defaults = catalog.defaults
  const provider =
    catalog.providers.find((item) => item.id === defaults.provider) ?? catalog.providers[0]
  const model = provider.models.some((item) => item.id === defaults.model)
    ? defaults.model
    : provider.models[0].id

  return {
    id: crypto.randomUUID(),
    name: defaults.name,
    provider: provider.id,
    model,
    requestsPerMonth: defaults.requestsPerMonth,
    avgInputTokens: defaults.avgInputTokens,
    avgOutputTokens: defaults.avgOutputTokens,
    taskType: defaults.taskType,
    qualityRequirement: defaults.qualityRequirement,
    repeatedPrefixShare: defaults.repeatedPrefixShare,
    batchEligibleShare: defaults.batchEligibleShare,
    inferredFields: [],
    ...overrides,
  }
}
