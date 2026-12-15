import { Logo } from '../components/brand/Logo'
import { ShareIcon } from '../components/icons'
import { HeadlineStats } from '../components/results/HeadlineStats'
import { Button } from '../components/ui/Button'

// Placeholder data until the cost engine is wired in.
const SAMPLE_REPORT = {
  currentMonthlyCost: 4280,
  optimizedMonthlyCost: 1940,
}

export function ResultsPreview() {
  return (
    <div className="flex min-h-svh flex-col bg-light-surface">
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-gutter-lg px-page-margin-mobile md:px-page-margin">
          <Logo />
          <Button variant="secondary" aria-label="Share report">
            <ShareIcon />
            <span className="hidden sm:inline">Share report</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin-mobile py-gutter-xl md:px-page-margin">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
              Your LLM cost report
            </h1>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Generated December 15, 2026 · Deterministic pricing · 2 workload lines
            </p>
          </div>
          <a
            href="#edit-workload"
            className="inline-flex min-h-11 items-center font-label text-label-lg text-light-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            Edit workload lines
          </a>
        </div>

        <HeadlineStats
          currentMonthlyCost={SAMPLE_REPORT.currentMonthlyCost}
          optimizedMonthlyCost={SAMPLE_REPORT.optimizedMonthlyCost}
        />
      </main>
    </div>
  )
}

export default ResultsPreview
