import { formatUSD } from '../../lib/format'
import { cn } from '../../lib/cn'

export interface LeverDatum {
  label: string
  /** Monthly dollars saved by this lever. */
  saving: number
}

export interface LeverChartProps {
  levers: LeverDatum[]
  className?: string
}

/**
 * Horizontal bars for savings levers. Bar widths are scaled against the largest
 * lever, and every row states the dollars saved per month.
 */
export function LeverChart({ levers, className }: LeverChartProps) {
  const maxSaving = Math.max(1, ...levers.map((lever) => lever.saving))

  return (
    <ul className={cn('flex flex-col gap-gutter-md', className)}>
      {levers.map((lever) => {
        const saving = Math.max(0, lever.saving)
        return (
          <li key={lever.label} className="flex flex-col gap-gutter-xs">
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface">{lever.label}</span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                −{formatUSD(saving)}/mo
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-light-surface-container-low">
              <div
                className="h-full rounded-full bg-savings-emerald"
                style={{ width: `${(saving / maxSaving) * 100}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
