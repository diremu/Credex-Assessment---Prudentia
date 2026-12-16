import { FeatureCard } from '../components/FeatureCard'
import Navbar from '../components/Navbar'
import {
  ArrowRightIcon,
  ClockIcon,
  LayersIcon,
  RouteIcon,
  TrendingDownIcon,
} from '../components/icons'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/ButtonLink'
import { LeverChart } from '../components/results/LeverChart'
import { formatUSD } from '../lib/format'

// Illustrative example until the cost engine is wired in. Lever savings sum to
// the $2,340/mo difference between $4,280 and $1,940.
const SAMPLE_REPORT = {
  baselineMonthlyCost: 4280,
  optimizedMonthlyCost: 1940,
  lines: [
    { name: 'Support bot', volume: '40k chats/mo', before: 2940, after: 1100 },
    { name: 'Nightly tagging', volume: '200k tickets/mo', before: 1340, after: 840 },
  ],
  levers: [
    { label: 'Model downgrade', saving: 1240 },
    { label: 'Prompt caching', saving: 520 },
    { label: 'Batch pricing', saving: 360 },
    { label: 'Routing', saving: 220 },
  ],
}

const savingsLevers = [
  {
    icon: TrendingDownIcon,
    title: 'Right-size the model',
    description:
      'Stop paying frontier prices for classification and extraction. Move each task to the cheapest model that clears its quality bar.',
  },
  {
    icon: LayersIcon,
    title: 'Prompt caching',
    description:
      'Repeated system prompts and shared context get billed on every request. Cache them and pay a fraction on re-reads.',
  },
  {
    icon: ClockIcon,
    title: 'Batch pricing',
    description:
      'Nightly tagging and backfills can wait 24 hours. Batch APIs often cut eligible work in half.',
  },
  {
    icon: RouteIcon,
    title: 'Smart routing',
    description:
      'Send easy requests to a small model and keep the hard ones on your current one. Only a slice of traffic needs the big model.',
  },
]

const steps = [
  {
    title: 'Describe your workload',
    description:
      'Write it the way you would explain it to a teammate. No token math, no dashboard digging.',
  },
  {
    title: 'Review the extracted lines',
    description:
      'We turn that description into structured workload lines. Every inferred value is marked so you can correct it.',
  },
  {
    title: 'Get your savings report',
    description:
      'See the cheaper models that fit, the pricing levers you are missing, and a shareable report.',
  },
]

const Landing = () => {
  return (
    <div className="flex min-h-svh flex-col bg-light-surface">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-gutter-xl px-page-margin-mobile py-section-sm md:grid-cols-2 md:px-page-margin md:py-section">
          <div className="flex flex-col items-start gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
                Trim the excess bills with us.
              </h1>
              <p className="max-w-md font-body text-body-lg text-light-on-surface-variant">
                Describe your LLM workload in plain English. Prudentia finds cheaper models,
                missing pricing levers, and what your bill should actually be.
              </p>
            </div>
            <div className="flex w-full flex-col items-stretch gap-gutter-sm sm:w-auto sm:flex-row sm:items-center">
              <ButtonLink href="#savings-levers">
                Reduce my bill
                <ArrowRightIcon size={16} />
              </ButtonLink>
              <ButtonLink href="#sample-report" variant="ghost">
                See a sample report
              </ButtonLink>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Prices from 6 providers and 18 models, checked December 2026.
            </p>
          </div>

          <div
            id="sample-report"
            aria-label="Sample savings report"
            className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-card-pad shadow-sm lg:rotate-2 lg:transform"
          >
            <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md ">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant">Sample report</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Support bot + nightly tagging
                </p>
              </div>
              <Badge variant="success">−55%</Badge>
            </div>

            <div className="flex flex-col gap-gutter-sm py-gutter-md">
              {SAMPLE_REPORT.lines.map((line) => (
                <div
                  key={line.name}
                  className="flex flex-wrap items-baseline justify-between gap-x-gutter-sm gap-y-gutter-xs"
                >
                  <div className="flex flex-col">
                    <span className="font-body text-body-sm text-light-on-surface">{line.name}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {line.volume}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    <span className="line-through decoration-light-outline">{formatUSD(line.before)}</span>
                    <span aria-hidden="true"> → </span>
                    <span className="sr-only"> to </span>
                    <span className="font-semibold text-light-secondary">
                      {formatUSD(line.after)}
                    </span>
                    /mo
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                Total monthly spend
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                <span className="line-through decoration-light-outline">
                  {formatUSD(SAMPLE_REPORT.baselineMonthlyCost)}
                </span>
                <span aria-hidden="true"> → </span>
                <span className="sr-only"> to </span>
                <span className="font-semibold text-light-secondary">
                  {formatUSD(SAMPLE_REPORT.optimizedMonthlyCost)}
                </span>
                /mo
              </span>
            </div>

            <div className="border-t border-light-outline-variant pt-gutter-md">
              <p className="font-label text-label-md uppercase tracking-wide text-light-on-surface-variant">
                Where the savings come from
              </p>
              <LeverChart levers={SAMPLE_REPORT.levers} className="mt-gutter-md" />
              <p className="mt-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Total saved:{' '}
                {formatUSD(SAMPLE_REPORT.baselineMonthlyCost - SAMPLE_REPORT.optimizedMonthlyCost)}
                /mo
              </p>
            </div>

            <div className="mt-gutter-md flex items-center justify-between gap-gutter-sm rounded-md bg-ink-navy px-gutter-md py-gutter-sm text-light-inverse-on-surface">
              <div className="flex flex-col">
                <span className="font-label text-label-lg">Annual savings</span>
                <span className="font-mono text-mono-sm text-light-inverse-primary tabular-nums">
                  Same quality bar · −55% vs today
                </span>
              </div>
              <span className="font-mono text-mono-lg tabular-nums">
                {formatUSD(
                  (SAMPLE_REPORT.baselineMonthlyCost - SAMPLE_REPORT.optimizedMonthlyCost) * 12,
                )}
              </span>
            </div>
          </div>
        </section>

        <section
          id="savings-levers"
          aria-labelledby="savings-levers-heading"
          className="mx-auto w-full max-w-5xl px-page-margin-mobile py-section-sm md:px-page-margin md:py-section"
        >
          <div className="flex max-w-2xl flex-col gap-gutter-sm">
            <p className="font-mono text-mono-md uppercase tracking-wide text-light-secondary">
              Where your budget leaks
            </p>
            <h2
              id="savings-levers-heading"
              className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg"
            >
              Four  ways teams fail to be prudent with their LLM bill
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Find out just how prudent you are right now, and how prudent you could still be.
            </p>
          </div>

          <div className="mt-gutter-xl grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
            {savingsLevers.map((lever) => (
              <FeatureCard key={lever.title} {...lever} />
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="border-y border-light-outline-variant bg-light-surface-container-low"
        >
          <div className="mx-auto w-full max-w-5xl px-page-margin-mobile py-section-sm md:px-page-margin md:py-section">
            <h2
              id="how-it-works-heading"
              className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg"
            >
              CHATGBT, how do i reduce my LLM bill?
            </h2>
            <ol className="mt-gutter-xl grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="flex flex-col gap-gutter-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-light-primary font-mono text-mono-md text-light-on-primary">
                    {index + 1}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">{step.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl flex-col gap-gutter-sm px-page-margin-mobile py-gutter-xl md:flex-row md:items-center md:justify-between md:px-page-margin">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Prudentia by Meterline
        </p>
        <p className="font-mono text-mono-sm text-light-on-surface-variant">
          Deterministic pricing · No login required
        </p>
      </footer>
    </div>
  )
}

export default Landing
