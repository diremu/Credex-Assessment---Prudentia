import { CATALOG } from './catalog.mjs'
import { getContextRates, getPricingRate, PRICING_AS_OF, PRICING_RATES, TIER_RANK } from './pricing.mjs'

const QUALITY_IDS = new Set(CATALOG.qualityRequirements.map((item) => item.id))
const MAX_REPORT_LINES = 100

const QUALITY_FLOORS = {
  must_stay_frontier: ['flagship'],
  good_enough: ['flagship', 'mid'],
  cheapest_that_works: ['flagship', 'mid', 'small'],
}

const LEVER_DEFINITIONS = [
  { id: 'model_downgrade', label: 'Model downgrade' },
  { id: 'prompt_caching', label: 'Prompt caching' },
  { id: 'batch_pricing', label: 'Batch pricing' },
]

const UNPRICED_NOTE =
  'No deterministic price is available for this model. Choose a listed model to include this line in totals.'

export class ReportValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ReportValidationError'
  }
}

const catalogIndex = (() => {
  const providers = new Map()
  const models = new Map()
  const modelOrder = new Map()
  let order = 0

  for (const provider of CATALOG.providers) {
    providers.set(provider.id, provider.label)
    for (const model of provider.models) {
      const key = `${provider.id}:${model.id}`
      models.set(key, { label: model.label, description: model.desc })
      modelOrder.set(key, order)
      order += 1
    }
  }

  return { providers, models, modelOrder }
})()

function providerLabel(providerId) {
  return catalogIndex.providers.get(providerId) ?? providerId
}

function modelLabel(providerId, modelId, customModel = '') {
  if (modelId === 'other') return customModel.trim() || 'Other (not listed)'
  return catalogIndex.models.get(`${providerId}:${modelId}`)?.label ?? modelId
}

function modelOrder(providerId, modelId) {
  return catalogIndex.modelOrder.get(`${providerId}:${modelId}`) ?? Number.MAX_SAFE_INTEGER
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function clampPercent(value) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

function findRate(provider, model) {
  if (model === 'other') return null
  return getPricingRate(provider, model)
}

function getModelCostPerRequest(line, rate) {
  const rates = getContextRates(rate, line.avgInputTokens)
  return (
    (line.avgInputTokens * rates.input + line.avgOutputTokens * rates.output) / 1_000_000
  )
}

function isBetterCandidate(candidate, best, line) {
  const costDiff = candidate.monthlyCost - best.monthlyCost
  if (Math.abs(costDiff) > 1e-9) return costDiff < 0

  const candidateSameProvider = candidate.rate.provider === line.provider ? 0 : 1
  const bestSameProvider = best.rate.provider === line.provider ? 0 : 1
  if (candidateSameProvider !== bestSameProvider) return candidateSameProvider < bestSameProvider

  const tierDiff =
    (TIER_RANK[candidate.rate.tier] ?? 9) - (TIER_RANK[best.rate.tier] ?? 9)
  if (tierDiff !== 0) return tierDiff < 0

  return (
    modelOrder(candidate.rate.provider, candidate.rate.model) <
    modelOrder(best.rate.provider, best.rate.model)
  )
}

function pickBestRate(line, rates) {
  let best = null
  for (const rate of rates) {
    const monthlyCost = getModelCostPerRequest(line, rate) * line.requestsPerMonth
    const candidate = { rate, monthlyCost }
    if (!best || isBetterCandidate(candidate, best, line)) best = candidate
  }
  return best
}

function chooseRecommendedRate(line, currentRate) {
  const floorTiers = QUALITY_FLOORS[line.qualityRequirement] ?? QUALITY_FLOORS.good_enough
  const isCurrent = (rate) =>
    rate.provider === line.provider && rate.model === line.model
  const candidates = Object.values(PRICING_RATES).filter(
    (rate) => isCurrent(rate) || floorTiers.includes(rate.tier),
  )

  const currentCost = getModelCostPerRequest(line, currentRate) * line.requestsPerMonth
  const isCheaper = (candidate) => candidate && candidate.monthlyCost < currentCost - 1e-9

  // Tier before vendor: try a cheaper option within the current provider first
  // so the recommendation avoids migration and prompt re-tuning when possible.
  const sameProviderBest = pickBestRate(
    line,
    candidates.filter((rate) => rate.provider === line.provider),
  )
  if (isCheaper(sameProviderBest)) return sameProviderBest.rate

  const globalBest = pickBestRate(line, candidates)
  if (isCheaper(globalBest)) return globalBest.rate

  return currentRate
}

function buildPricedLine(line, currentRate) {
  const recommendedRate = chooseRecommendedRate(line, currentRate)
  const recommendedRates = getContextRates(recommendedRate, line.avgInputTokens)

  const baselinePerRequest = getModelCostPerRequest(line, currentRate)
  const afterModelPerRequest = getModelCostPerRequest(line, recommendedRate)

  const repeatedShare = line.repeatedPrefixShare / 100
  const cacheSavingPerRequest =
    recommendedRates.cachedInput === null || repeatedShare <= 0
      ? 0
      : Math.max(
          0,
          (line.avgInputTokens *
            repeatedShare *
            (recommendedRates.input - recommendedRates.cachedInput)) /
            1_000_000,
        )
  const afterCachePerRequest = afterModelPerRequest - cacheSavingPerRequest

  const batchShare = line.batchEligibleShare / 100
  let batchSavingPerRequest = 0
  if (recommendedRate.batchMultiplier != null && batchShare > 0) {
    const batchBasePerRequest =
      recommendedRate.batchStacksWithCache === false
        ? afterModelPerRequest
        : afterCachePerRequest
    const batchCostPerRequest = batchBasePerRequest * recommendedRate.batchMultiplier
    const batchDelta = afterCachePerRequest - batchCostPerRequest
    if (batchDelta > 0) batchSavingPerRequest = batchShare * batchDelta
  }

  const requests = line.requestsPerMonth
  const baselineMonthlyCost = roundMoney(baselinePerRequest * requests)
  const modelDowngrade = roundMoney(
    Math.max(0, (baselinePerRequest - afterModelPerRequest) * requests),
  )
  const promptCaching = roundMoney(Math.max(0, cacheSavingPerRequest * requests))
  const batchPricing = roundMoney(Math.max(0, batchSavingPerRequest * requests))
  const monthlySavings = roundMoney(modelDowngrade + promptCaching + batchPricing)
  const optimizedMonthlyCost = roundMoney(Math.max(0, baselineMonthlyCost - monthlySavings))
  const modelChanged =
    recommendedRate.provider !== line.provider || recommendedRate.model !== line.model

  return {
    id: line.id,
    name: line.name,
    provider: line.provider,
    model: line.model,
    customModel: line.customModel,
    currentModel: {
      provider: line.provider,
      providerLabel: providerLabel(line.provider),
      model: line.model,
      modelLabel: modelLabel(line.provider, line.model, line.customModel),
      tier: currentRate.tier,
    },
    recommendedModel: {
      provider: recommendedRate.provider,
      providerLabel: providerLabel(recommendedRate.provider),
      model: recommendedRate.model,
      modelLabel: modelLabel(recommendedRate.provider, recommendedRate.model),
      tier: recommendedRate.tier,
    },
    modelChanged,
    pricingAvailable: true,
    pricingNote: recommendedRate.note ?? null,
    baselineMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    levers: {
      modelDowngrade,
      promptCaching,
      batchPricing,
    },
    inputs: {
      requestsPerMonth: line.requestsPerMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
    },
  }
}

function buildUnpricedLine(line) {
  return {
    id: line.id,
    name: line.name,
    provider: line.provider,
    model: line.model,
    customModel: line.customModel,
    currentModel: {
      provider: line.provider,
      providerLabel: providerLabel(line.provider),
      model: line.model,
      modelLabel: modelLabel(line.provider, line.model, line.customModel),
      tier: null,
    },
    recommendedModel: null,
    modelChanged: false,
    pricingAvailable: false,
    pricingNote: UNPRICED_NOTE,
    baselineMonthlyCost: null,
    optimizedMonthlyCost: null,
    monthlySavings: null,
    levers: {
      modelDowngrade: null,
      promptCaching: null,
      batchPricing: null,
    },
    inputs: {
      requestsPerMonth: line.requestsPerMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
    },
  }
}

/**
 * Validate and normalize the JSON body for POST /api/report.
 * @param {unknown} payload
 */
export function validateReportPayload(payload) {
  if (typeof payload !== 'object' || payload === null) {
    throw new ReportValidationError('Request body must be a JSON object with a "lines" array.')
  }

  const rawLines = /** @type {{ lines?: unknown }} */ (payload).lines
  if (!Array.isArray(rawLines) || rawLines.length === 0) {
    throw new ReportValidationError('Send at least one workload line in "lines".')
  }
  if (rawLines.length > MAX_REPORT_LINES) {
    throw new ReportValidationError(`A report can include at most ${MAX_REPORT_LINES} workload lines.`)
  }

  return rawLines.map((raw, index) => {
    const prefix = `lines[${index}]`
    if (typeof raw !== 'object' || raw === null) {
      throw new ReportValidationError(`${prefix} must be an object.`)
    }
    const line = /** @type {Record<string, unknown>} */ (raw)

    function readString(field, { max, fallback = '' } = {}) {
      const value = line[field]
      if (value === undefined || value === null) {
        if (fallback !== undefined) return fallback
        throw new ReportValidationError(`${prefix}.${field} is required.`)
      }
      if (typeof value !== 'string') {
        throw new ReportValidationError(`${prefix}.${field} must be a string.`)
      }
      const trimmed = value.trim()
      return max ? trimmed.slice(0, max) : trimmed
    }

    function readNumber(field) {
      const value = line[field]
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new ReportValidationError(`${prefix}.${field} must be a finite number.`)
      }
      return value
    }

    const name = readString('name', { max: 60 }) || `Workload line ${index + 1}`
    const provider = readString('provider', { max: 80 })
    const model = readString('model', { max: 120 })
    if (!provider) throw new ReportValidationError(`${prefix}.provider is required.`)
    if (!model) throw new ReportValidationError(`${prefix}.model is required.`)
    const customModel = readString('customModel', { max: 80, fallback: '' })

    const MAX_REQUESTS_PER_MONTH = 1_000_000_000
    const MAX_TOKENS_PER_REQUEST = 100_000_000
    const requestsPerMonth = Math.max(0, Math.round(readNumber('requestsPerMonth')))
    const avgInputTokens = Math.max(0, Math.round(readNumber('avgInputTokens')))
    const avgOutputTokens = Math.max(0, Math.round(readNumber('avgOutputTokens')))
    if (requestsPerMonth > MAX_REQUESTS_PER_MONTH) {
      throw new ReportValidationError(
        `${prefix}.requestsPerMonth must be at most ${MAX_REQUESTS_PER_MONTH}.`,
      )
    }
    if (avgInputTokens > MAX_TOKENS_PER_REQUEST || avgOutputTokens > MAX_TOKENS_PER_REQUEST) {
      throw new ReportValidationError(
        `${prefix} token counts must be at most ${MAX_TOKENS_PER_REQUEST}.`,
      )
    }
    const repeatedPrefixShare = clampPercent(readNumber('repeatedPrefixShare'))
    const batchEligibleShare = clampPercent(readNumber('batchEligibleShare'))

    const taskType = readString('taskType', { max: 60 }) || 'chat'
    const qualityRequirement = readString('qualityRequirement', { max: 60 })
    if (!QUALITY_IDS.has(qualityRequirement)) {
      throw new ReportValidationError(
        `${prefix}.qualityRequirement must be one of: ${[...QUALITY_IDS].join(', ')}.`,
      )
    }

    const id = readString('id', { max: 120 }) || `line-${index + 1}`

    return {
      id,
      name,
      provider,
      model,
      customModel,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      taskType,
      qualityRequirement,
      repeatedPrefixShare,
      batchEligibleShare,
    }
  })
}

/**
 * Build the deterministic cost report for validated workload lines.
 * Lever order: model downgrade within the quality floor, then prompt caching,
 * then batch pricing. Each lever is priced on the result of the previous one
 * and provider stacking rules prevent double counting.
 */
export function buildReport(lines) {
  const lineReports = lines.map((line) => {
    const currentRate = findRate(line.provider, line.model)
    if (!currentRate) return buildUnpricedLine(line)
    return buildPricedLine(line, currentRate)
  })

  const pricedLines = lineReports.filter((line) => line.pricingAvailable)
  const totals = pricedLines.reduce(
    (acc, line) => {
      acc.baselineMonthlyCost += line.baselineMonthlyCost ?? 0
      acc.modelDowngrade += line.levers.modelDowngrade ?? 0
      acc.promptCaching += line.levers.promptCaching ?? 0
      acc.batchPricing += line.levers.batchPricing ?? 0
      return acc
    },
    {
      baselineMonthlyCost: 0,
      modelDowngrade: 0,
      promptCaching: 0,
      batchPricing: 0,
    },
  )

  const baselineMonthlyCost = roundMoney(totals.baselineMonthlyCost)
  const modelDowngrade = roundMoney(totals.modelDowngrade)
  const promptCaching = roundMoney(totals.promptCaching)
  const batchPricing = roundMoney(totals.batchPricing)
  const monthlySavings = roundMoney(modelDowngrade + promptCaching + batchPricing)
  const optimizedMonthlyCost = roundMoney(Math.max(0, baselineMonthlyCost - monthlySavings))

  return {
    pricingAsOf: PRICING_AS_OF,
    currency: 'USD',
    totals: {
      baselineMonthlyCost,
      optimizedMonthlyCost,
      monthlySavings,
      annualSavings: roundMoney(monthlySavings * 12),
      savingsPercent:
        baselineMonthlyCost > 0 ? Math.round((monthlySavings / baselineMonthlyCost) * 100) : 0,
      totalLines: lineReports.length,
      pricedLines: pricedLines.length,
      unpricedLines: lineReports.length - pricedLines.length,
    },
    levers: LEVER_DEFINITIONS.map((lever) => ({
      ...lever,
      saving:
        lever.id === 'model_downgrade'
          ? modelDowngrade
          : lever.id === 'prompt_caching'
            ? promptCaching
            : batchPricing,
    })),
    lines: lineReports,
  }
}
