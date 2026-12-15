import { formatUSD } from '../../lib/format'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

export interface HeadlineStatsProps {
  currentMonthlyCost: number
  optimizedMonthlyCost: number
  /** Defaults to (current - optimized) * 12. */
  annualSavings?: number
  className?: string
}

export function HeadlineStats({
  currentMonthlyCost,
  optimizedMonthlyCost,
  annualSavings,
  className,
}: HeadlineStatsProps) {
  const monthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost)
  const annual = annualSavings ?? monthlySavings * 12
  const savingsPercent =
    currentMonthlyCost > 0 ? Math.round((monthlySavings / currentMonthlyCost) * 100) : 0

  return (
    <section
      aria-label="Headline savings summary"
      className={`grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3 ${className ?? ''}`}
    >
      <Card className="flex h-full flex-col justify-between gap-gutter-sm">
        <span className="font-label text-label-lg text-light-on-surface-variant">
          Current monthly spend
        </span>
        <p className="font-mono text-display-lg text-light-on-surface tabular-nums">
          {formatUSD(currentMonthlyCost)}
        </p>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          At unoptimised list rates
        </span>
      </Card>

      <Card className="flex h-full flex-col justify-between gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-lg text-light-on-surface-variant">
            Optimised monthly spend
          </span>
          {savingsPercent > 0 ? (
            <Badge variant="success" role="status">
              savings −{savingsPercent}%
            </Badge>
          ) : null}
        </div>
        <p className="font-mono text-display-lg text-light-secondary tabular-nums">
          {formatUSD(optimizedMonthlyCost)}
        </p>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Same output quality targets
        </span>
      </Card>

      <Card variant="dark" className="flex h-full flex-col justify-between gap-gutter-sm">
        <span className="font-label text-label-lg text-light-inverse-primary">Annual savings</span>
        <p className="font-mono text-display-xl-mobile tabular-nums md:text-display-xl">
          {formatUSD(annual)}
        </p>
        <span className="font-mono text-mono-sm text-light-inverse-primary tabular-nums">
          {formatUSD(monthlySavings)} saved every month
        </span>
      </Card>
    </section>
  )
}
