import { cn } from '../../lib/cn'
import { hintClassName, inputClassName, labelClassName } from '../../lib/styles'
import {
  MODEL_OPTIONS,
  PROVIDERS,
  PROVIDER_LABELS,
  QUALITY_REQUIREMENTS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPES,
  TASK_TYPE_LABELS,
  type ProviderId,
  type QualityRequirement,
  type TaskType,
  type WorkloadField,
  type WorkloadLine,
} from '../../lib/workload'
import { Trash2Icon } from '../icons'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { Select } from '../ui/Select'

export interface WorkloadLineCardProps {
  line: WorkloadLine
  index: number
  canRemove: boolean
  onUpdate: (patch: Partial<WorkloadLine>) => void
  onRemove: () => void
}

function InferredBadge({ line, field }: { line: WorkloadLine; field: WorkloadField }) {
  if (!line.inferredFields.includes(field)) return null
  return <Badge variant="warning">Inferred</Badge>
}

function toNonNegativeInt(value: string): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0
}

export function WorkloadLineCard({
  line,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: WorkloadLineCardProps) {
  const idPrefix = `line-${line.id}`
  const models = MODEL_OPTIONS[line.provider]
  const selectedModel = models.some((model) => model.id === line.model)
    ? line.model
    : models[0].id

  return (
    <Card as="article" aria-labelledby={`${idPrefix}-heading`} className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-light-secondary-container font-mono text-mono-sm text-light-on-secondary-container">
            {index + 1}
          </span>
          <h3 id={`${idPrefix}-heading`} className="font-title text-title-md text-light-on-surface">
            {line.name.trim() || `Workload line ${index + 1}`}
          </h3>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          title={canRemove ? undefined : 'At least one workload line is required'}
          className="inline-flex min-h-11 items-center gap-gutter-xs rounded-sm px-gutter-sm font-label text-label-md text-light-on-surface-variant transition-colors duration-state-change hover:bg-light-error-container hover:text-light-on-error-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-light-on-surface-variant"
        >
          <Trash2Icon size={16} />
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-12">
        <div className="flex flex-col gap-gutter-xs md:col-span-4">
          <label htmlFor={`${idPrefix}-name`} className={labelClassName}>
            Line name
            <InferredBadge line={line} field="name" />
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            maxLength={60}
            value={line.name}
            onChange={(event) => onUpdate({ name: event.target.value })}
            placeholder="e.g. Support bot"
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-3">
          <label htmlFor={`${idPrefix}-provider`} className={labelClassName}>
            <span id={`${idPrefix}-provider-label`}>Provider</span>
            <InferredBadge line={line} field="provider" />
          </label>
          <Select
            id={`${idPrefix}-provider`}
            aria-labelledby={`${idPrefix}-provider-label`}
            value={line.provider}
            onChange={(value) => {
              const provider = value as ProviderId
              onUpdate({
                provider,
                model: MODEL_OPTIONS[provider][0].id,
                customModel: '',
              })
            }}
            options={PROVIDERS.map((provider) => ({
              value: provider,
              label: PROVIDER_LABELS[provider],
            }))}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-5">
          <label htmlFor={`${idPrefix}-model`} className={labelClassName}>
            <span id={`${idPrefix}-model-label`}>Current model</span>
            <InferredBadge line={line} field="model" />
          </label>
          <Select
            id={`${idPrefix}-model`}
            aria-labelledby={`${idPrefix}-model-label`}
            value={selectedModel}
            onChange={(value) =>
              onUpdate({
                model: value,
                ...(value === 'other' ? {} : { customModel: '' }),
              })
            }
            options={models.map((model) => ({
              value: model.id,
              label: model.label,
              description: model.desc,
            }))}
          />
          {line.model === 'other' ? (
            <div className="mt-gutter-xs flex flex-col gap-gutter-xs">
              <label htmlFor={`${idPrefix}-custom-model`} className={hintClassName}>
                Model name
              </label>
              <input
                id={`${idPrefix}-custom-model`}
                type="text"
                maxLength={80}
                value={line.customModel ?? ''}
                onChange={(event) => onUpdate({ customModel: event.target.value })}
                placeholder="e.g. gpt-6.1-sol"
                className={inputClassName}
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-4">
          <label htmlFor={`${idPrefix}-task`} className={labelClassName}>
            <span id={`${idPrefix}-task-label`}>Task type</span>
            <InferredBadge line={line} field="taskType" />
          </label>
          <Select
            id={`${idPrefix}-task`}
            aria-labelledby={`${idPrefix}-task-label`}
            value={line.taskType}
            onChange={(value) => onUpdate({ taskType: value as TaskType })}
            options={TASK_TYPES.map((task) => ({
              value: task,
              label: TASK_TYPE_LABELS[task],
            }))}
          />
        </div>

        <fieldset className="flex flex-col gap-gutter-xs md:col-span-8">
          <legend className={labelClassName}>
            Quality requirement
            <InferredBadge line={line} field="qualityRequirement" />
          </legend>
          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3">
            {QUALITY_REQUIREMENTS.map((requirement) => {
              const isChecked = line.qualityRequirement === requirement
              return (
                <label
                  key={requirement}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center gap-gutter-sm rounded-sm border px-gutter-sm py-gutter-xs font-label text-label-md transition-colors duration-state-change focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-light-primary',
                    isChecked
                      ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low',
                  )}
                >
                  <input
                    type="radio"
                    name={`${idPrefix}-quality`}
                    value={requirement}
                    checked={isChecked}
                    onChange={() =>
                      onUpdate({ qualityRequirement: requirement as QualityRequirement })
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                      isChecked
                        ? 'border-light-primary bg-light-primary'
                        : 'border-light-outline bg-light-surface-container-lowest',
                    )}
                  >
                    {isChecked ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                  </span>
                  {QUALITY_REQUIREMENT_LABELS[requirement]}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-gutter-xs md:col-span-4">
          <label htmlFor={`${idPrefix}-requests`} className={labelClassName}>
            Requests / month
            <InferredBadge line={line} field="requestsPerMonth" />
          </label>
          <input
            id={`${idPrefix}-requests`}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={line.requestsPerMonth}
            onChange={(event) => onUpdate({ requestsPerMonth: toNonNegativeInt(event.target.value) })}
            className={cn(inputClassName, 'font-mono text-mono-md tabular-nums')}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-4">
          <label htmlFor={`${idPrefix}-input-tokens`} className={labelClassName}>
            Avg input tokens / request
            <InferredBadge line={line} field="avgInputTokens" />
          </label>
          <input
            id={`${idPrefix}-input-tokens`}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={line.avgInputTokens}
            onChange={(event) => onUpdate({ avgInputTokens: toNonNegativeInt(event.target.value) })}
            className={cn(inputClassName, 'font-mono text-mono-md tabular-nums')}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-4">
          <label htmlFor={`${idPrefix}-output-tokens`} className={labelClassName}>
            Avg output tokens / request
            <InferredBadge line={line} field="avgOutputTokens" />
          </label>
          <input
            id={`${idPrefix}-output-tokens`}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={line.avgOutputTokens}
            onChange={(event) => onUpdate({ avgOutputTokens: toNonNegativeInt(event.target.value) })}
            className={cn(inputClassName, 'font-mono text-mono-md tabular-nums')}
          />
        </div>

        <div className="flex flex-col gap-gutter-sm md:col-span-6">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label htmlFor={`${idPrefix}-prefix-share`} className={labelClassName}>
              Repeated prefix share
              <InferredBadge line={line} field="repeatedPrefixShare" />
            </label>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {line.repeatedPrefixShare}%
            </span>
          </div>
          <input
            id={`${idPrefix}-prefix-share`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={line.repeatedPrefixShare}
            onChange={(event) => onUpdate({ repeatedPrefixShare: Number(event.target.value) })}
            aria-describedby={`${idPrefix}-prefix-hint`}
            className="h-2 w-full cursor-pointer accent-light-primary"
          />
          <p id={`${idPrefix}-prefix-hint`} className={hintClassName}>
            Share of input tokens reused every request: system prompt, shared docs, fixed examples.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm md:col-span-6">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label htmlFor={`${idPrefix}-batch-share`} className={labelClassName}>
              Can wait up to 24h
              <InferredBadge line={line} field="batchEligibleShare" />
            </label>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {line.batchEligibleShare}%
            </span>
          </div>
          <input
            id={`${idPrefix}-batch-share`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={line.batchEligibleShare}
            onChange={(event) => onUpdate({ batchEligibleShare: Number(event.target.value) })}
            aria-describedby={`${idPrefix}-batch-hint`}
            className="h-2 w-full cursor-pointer accent-light-primary"
          />
          <p id={`${idPrefix}-batch-hint`} className={hintClassName}>
            Share of requests that can use batch pricing. Nightly and backfill jobs often qualify.
          </p>
        </div>
      </div>
    </Card>
  )
}
