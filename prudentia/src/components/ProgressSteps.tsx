import { cn } from '../lib/cn'

const STEPS = ['Describe', 'Review', 'Results'] as const

export interface ProgressStepsProps {
  /** 1-based step to highlight. */
  current: 1 | 2 | 3
  /**
   * When provided, each step becomes a button that jumps to its section.
   * Without it the steps render as plain, non-interactive labels.
   */
  onStepSelect?: (step: 1 | 2 | 3) => void
  className?: string
}

function stepClasses(isCurrent: boolean, isInteractive: boolean): string {
  return cn(
    'rounded-full px-gutter-sm py-gutter-xs font-mono text-mono-sm transition-colors duration-300',
    isCurrent
      ? 'bg-light-primary text-light-on-primary'
      : 'text-light-on-surface-variant',
    isInteractive &&
      !isCurrent &&
      'hover:bg-light-secondary-container hover:text-light-on-secondary-container',
    isInteractive &&
      'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
  )
}

export function ProgressSteps({ current, onStepSelect, className }: ProgressStepsProps) {
  return (
    <ol
      aria-label="Progress"
      className={cn('flex flex-wrap items-center gap-gutter-sm font-label text-label-md', className)}
    >
      {STEPS.map((label, index) => {
        const step = (index + 1) as 1 | 2 | 3
        const isCurrent = step === current
        const classes = stepClasses(isCurrent, Boolean(onStepSelect))

        return (
          <li key={label} className="flex items-center gap-gutter-sm">
            {index > 0 ? (
              <span aria-hidden="true" className="text-light-on-surface-variant">
                →
              </span>
            ) : null}
            {onStepSelect ? (
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onStepSelect(step)}
                className={classes}
              >
                {step} {label}
              </button>
            ) : (
              <span aria-current={isCurrent ? 'step' : undefined} className={classes}>
                {step} {label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
