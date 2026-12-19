import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../components/brand/Logo'
import { ShareIcon } from '../components/icons'
import { HeadlineStats } from '../components/results/HeadlineStats'
import { LeverChart } from '../components/results/LeverChart'
import { SiteFooter } from '../components/SiteFooter'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ButtonLink } from '../components/ui/ButtonLink'
import { Card } from '../components/ui/Card'
import { formatUSD } from '../lib/format'
import {
  buildShareUrl,
  fetchReport,
  parseSharedSearch,
  ReportError,
  type CostReport,
  type ReportLine,
} from '../lib/report'
import { useCatalogStore } from '../store/catalogStore'
import { useWorkloadStore } from '../store/workloadStore'

const numberFormat = new Intl.NumberFormat('en-US')

function formatPricingDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const LEVER_LABELS: Record<string, string> = {
  modelDowngrade: 'Model downgrade',
  promptCaching: 'Prompt caching',
  batchPricing: 'Batch pricing',
}

function LineLeverSummary({ line }: { line: ReportLine }) {
  if (!line.pricingAvailable) return null

  const savings = [
    { label: LEVER_LABELS.modelDowngrade, value: line.levers.modelDowngrade ?? 0 },
    { label: LEVER_LABELS.promptCaching, value: line.levers.promptCaching ?? 0 },
    { label: LEVER_LABELS.batchPricing, value: line.levers.batchPricing ?? 0 },
  ].filter((entry) => entry.value > 0)

  if (savings.length === 0) {
    return (
      <p className="font-body text-body-sm text-light-on-surface-variant">
        No additional model, caching, or batch savings apply to this line.
      </p>
    )
  }

  return (
    <dl className="grid grid-cols-1 gap-gutter-xs sm:grid-cols-3">
      {savings.map((entry) => (
        <div
          key={entry.label}
          className="flex items-baseline justify-between gap-gutter-sm rounded-sm bg-light-surface-container-low px-gutter-sm py-gutter-xs"
        >
          <dt className="font-label text-label-md text-light-on-surface-variant">
            {entry.label}
          </dt>
          <dd className="font-mono text-mono-md text-light-secondary tabular-nums">
            −{formatUSD(entry.value, { showCents: true })}/mo
          </dd>
        </div>
      ))}
    </dl>
  )
}

function WorkloadLineResult({ line, index }: { line: ReportLine; index: number }) {
  const current = `${line.currentModel.providerLabel} · ${line.currentModel.modelLabel}`
  const recommended = line.recommendedModel
    ? `${line.recommendedModel.providerLabel} · ${line.recommendedModel.modelLabel}`
    : null

  return (
    <Card as="article" className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex min-w-0 items-start gap-gutter-sm">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-secondary-container font-mono text-mono-sm text-light-on-secondary-container">
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <h3 className="font-title text-title-md text-light-on-surface">
              {line.name || `Workload line ${index + 1}`}
            </h3>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {numberFormat.format(line.inputs.requestsPerMonth)} requests/mo ·{' '}
              {numberFormat.format(line.inputs.avgInputTokens)} input ·{' '}
              {numberFormat.format(line.inputs.avgOutputTokens)} output tokens/request
            </p>
          </div>
        </div>

        {line.pricingAvailable &&
        line.baselineMonthlyCost !== null &&
        line.optimizedMonthlyCost !== null ? (
          <div className="flex flex-col items-start gap-gutter-xs sm:items-end">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              <span className="line-through decoration-light-outline">
                {formatUSD(line.baselineMonthlyCost, { showCents: true })}
              </span>
              <span aria-hidden="true"> → </span>
              <span className="sr-only"> to </span>
              <span className="font-semibold text-light-secondary">
                {formatUSD(line.optimizedMonthlyCost, { showCents: true })}
              </span>{' '}
              /mo
            </span>
            <Badge variant={(line.monthlySavings ?? 0) > 0 ? 'success' : 'neutral'}>
              {(line.monthlySavings ?? 0) > 0
                ? `Save ${formatUSD(line.monthlySavings ?? 0, { showCents: true })}/mo`
                : 'Already optimised'}
            </Badge>
          </div>
        ) : (
          <Badge variant="warning">Not priced</Badge>
        )}
      </div>

      {!line.pricingAvailable ? (
        <p className="rounded-sm border border-amber-warning/30 bg-amber-container px-gutter-md py-gutter-sm font-body text-body-sm text-on-amber-container">
          {line.pricingNote}
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 items-stretch gap-gutter-sm md:grid-cols-[1fr_auto_1fr] md:items-center">
            <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm">
              <p className="font-mono text-mono-sm uppercase tracking-wide text-light-on-surface-variant">
                Current model
              </p>
              <p className="mt-gutter-xs font-body text-body-md text-light-on-surface">{current}</p>
            </div>
            <span
              aria-hidden="true"
              className="hidden text-center font-mono text-mono-md text-light-outline md:block"
            >
              →
            </span>
            <div className="rounded-sm border border-light-secondary/30 bg-light-secondary-container/40 px-gutter-md py-gutter-sm">
              <p className="font-mono text-mono-sm uppercase tracking-wide text-light-on-secondary-container">
                {line.modelChanged ? 'Recommended model' : 'Current model kept'}
              </p>
              <p className="mt-gutter-xs font-body text-body-md text-light-on-surface">
                {line.modelChanged && recommended ? recommended : current}
              </p>
              {!line.modelChanged ? (
                <p className="mt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                  No cheaper model clears this line&apos;s quality floor.
                </p>
              ) : null}
            </div>
          </div>

          <LineLeverSummary line={line} />

          {line.pricingNote ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">{line.pricingNote}</p>
          ) : null}
        </div>
      )}
    </Card>
  )
}

export function Report() {
  const location = useLocation()
  const navigate = useNavigate()

  const storedLines = useWorkloadStore((state) => state.lines)
  const replaceLines = useWorkloadStore((state) => state.replaceLines)
  const loadCatalog = useCatalogStore((state) => state.loadCatalog)

  const sharedLines = useMemo(() => parseSharedSearch(location.search), [location.search])
  const hasInvalidShare = sharedLines === null
  const isSharedReport = Array.isArray(sharedLines)
  const activeLines = useMemo(() => {
    if (sharedLines === null) return []
    if (sharedLines !== undefined) return sharedLines
    return storedLines
  }, [sharedLines, storedLines])

  interface LoadedReport {
    key: string
    status: 'ready' | 'error'
    report: CostReport | null
    error: string | null
  }

  const [loaded, setLoaded] = useState<LoadedReport | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle')
  const [isImporting, setIsImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const linesKey = useMemo(
    () =>
      JSON.stringify(
        activeLines.map((line) => [
          line.id,
          line.name,
          line.provider,
          line.model,
          line.customModel ?? '',
          line.requestsPerMonth,
          line.avgInputTokens,
          line.avgOutputTokens,
          line.taskType,
          line.qualityRequirement,
          line.repeatedPrefixShare,
          line.batchEligibleShare,
        ]),
      ),
    [activeLines],
  )
  const requestKey = `${reloadKey}:${linesKey}`

  useEffect(() => {
    if (activeLines.length === 0 || hasInvalidShare) return

    const controller = new AbortController()
    fetchReport(activeLines, { signal: controller.signal })
      .then((result) => {
        setLoaded({ key: requestKey, status: 'ready', report: result, error: null })
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setLoaded({
          key: requestKey,
          status: 'error',
          report: null,
          error:
            caught instanceof ReportError
              ? caught.message
              : 'Something went wrong while calculating your report. Try again.',
        })
      })

    return () => controller.abort()
  }, [activeLines, hasInvalidShare, requestKey])

  useEffect(() => {
    if (shareState === 'idle') return
    const timer = window.setTimeout(() => setShareState('idle'), 4000)
    return () => window.clearTimeout(timer)
  }, [shareState])

  const current = loaded?.key === requestKey ? loaded : null
  const isInactive = hasInvalidShare || activeLines.length === 0
  const status = isInactive ? 'idle' : current ? current.status : 'loading'
  const report = current?.report ?? null
  const error = current?.error ?? null

  useEffect(() => {
    if (!report) return
    const previousTitle = document.title
    document.title =
      report.totals.monthlySavings >= 0.005
        ? `Save ${formatUSD(report.totals.monthlySavings)}/mo on LLM costs · Prudentia`
        : 'LLM cost report · Prudentia'
    return () => {
      document.title = previousTitle
    }
  }, [report])

  const handleShare = useCallback(async () => {
    if (activeLines.length === 0) return
    const url = buildShareUrl(activeLines)
    window.history.replaceState(window.history.state, '', url)
    try {
      await navigator.clipboard.writeText(url)
      setShareState('copied')
    } catch {
      setShareState('error')
    }
  }, [activeLines])

  const handleEditShared = useCallback(async () => {
    if (!Array.isArray(sharedLines)) return
    setIsImporting(true)
    setImportError(null)
    const catalog = useCatalogStore.getState().catalog ?? (await loadCatalog())
    if (!catalog) {
      setImportError('Could not load the model catalog. Try again in a moment.')
      setIsImporting(false)
      return
    }
    replaceLines(activeLines, catalog)
    setIsImporting(false)
    navigate('/optimize')
  }, [activeLines, loadCatalog, navigate, replaceLines, sharedLines])

  const lineCount = report?.totals.totalLines ?? activeLines.length
  const pricingDate = report ? formatPricingDate(report.pricingAsOf) : null

  return (
    <div className="flex min-h-svh flex-col bg-light-surface">
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-gutter-lg px-page-margin-mobile md:px-page-margin">
          <Logo />
          <Button
            variant="secondary"
            aria-label="Share report"
            onClick={() => void handleShare()}
            disabled={activeLines.length === 0 || hasInvalidShare || status === 'loading'}
          >
            <ShareIcon size={16} />
            <span className="hidden sm:inline">
              {shareState === 'copied' ? 'Link copied' : 'Share report'}
            </span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin-mobile py-gutter-xl md:px-page-margin">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
                Your LLM cost report
              </h1>
              {isSharedReport ? <Badge variant="neutral">Shared report</Badge> : null}
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {pricingDate ? `Pricing checked ${pricingDate} · ` : ''}Deterministic list-price
              estimate · {lineCount} workload {lineCount === 1 ? 'line' : 'lines'}
            </p>
            {shareState !== 'idle' ? (
              <p
                role="status"
                className="font-body text-body-sm text-light-secondary"
              >
                {shareState === 'copied'
                  ? 'Share link copied to clipboard.'
                  : 'Could not copy automatically — the shareable link is now in your address bar.'}
              </p>
            ) : null}
          </div>

          {hasInvalidShare ? null : isSharedReport ? (
            <Button
              variant="ghost"
              onClick={() => void handleEditShared()}
              disabled={isImporting}
              aria-busy={isImporting}
            >
              {isImporting ? 'Loading workload…' : 'Edit this workload'}
            </Button>
          ) : (
            <ButtonLink to="/optimize" variant="ghost">
              Edit workload lines
            </ButtonLink>
          )}
        </div>

        {importError ? (
          <p role="alert" className="font-body text-body-sm text-light-on-error-container">
            {importError}
          </p>
        ) : null}

        {hasInvalidShare ? (
          <Card as="section" className="flex flex-col items-start gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              This share link is invalid
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              The workload data in this URL is incomplete or corrupted. Ask for a fresh link, or
              describe your workload to build a new report.
            </p>
            <ButtonLink to="/optimize">Build my report</ButtonLink>
          </Card>
        ) : activeLines.length === 0 ? (
          <Card as="section" className="flex flex-col items-start gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No workload lines yet
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Describe your workload or add a line manually, then calculate your savings.
            </p>
            <ButtonLink to="/optimize">Describe your workload</ButtonLink>
          </Card>
        ) : status === 'error' ? (
          <Card as="section" className="flex flex-col items-start gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              We couldn&apos;t calculate this report
            </h2>
            <p role="alert" className="font-body text-body-sm text-light-on-error-container">
              {error}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button onClick={() => setReloadKey((key) => key + 1)}>Try again</Button>
              <ButtonLink to="/optimize" variant="secondary">
                Review workload
              </ButtonLink>
            </div>
          </Card>
        ) : !report || status === 'loading' ? (
          <Card as="section" className="flex flex-col items-start gap-gutter-sm">
            <p role="status" className="font-body text-body-md text-light-on-surface-variant">
              Calculating your savings from provider list prices…
            </p>
          </Card>
        ) : (
          <>
            <HeadlineStats
              currentMonthlyCost={report.totals.baselineMonthlyCost}
              optimizedMonthlyCost={report.totals.optimizedMonthlyCost}
              annualSavings={report.totals.annualSavings}
            />

            <div className="grid grid-cols-1 gap-gutter-md lg:grid-cols-[1.15fr_0.85fr]">
              <Card as="section" aria-labelledby="lever-breakdown-heading">
                <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <p className="font-mono text-mono-sm uppercase tracking-wide text-light-secondary">
                      Savings breakdown
                    </p>
                    <h2
                      id="lever-breakdown-heading"
                      className="font-headline text-headline-md text-light-on-surface"
                    >
                      Where the savings come from
                    </h2>
                  </div>
                  <Badge variant={report.totals.monthlySavings > 0 ? 'success' : 'neutral'}>
                    −{report.totals.savingsPercent}%
                  </Badge>
                </div>
                <LeverChart
                  className="mt-gutter-lg"
                  levers={report.levers.map((lever) => ({
                    label: lever.label,
                    saving: lever.saving,
                  }))}
                />
                <p className="mt-gutter-lg border-t border-light-outline-variant pt-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Total saved: {formatUSD(report.totals.monthlySavings)}
                  /mo · {formatUSD(report.totals.annualSavings)}/yr
                </p>
              </Card>

              <Card as="section" variant="subtle" className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-mono text-mono-sm uppercase tracking-wide text-light-secondary">
                    How this is priced
                  </p>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Deterministic by design
                  </h2>
                </div>
                <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                  <li>
                    Lever order: model downgrade within the quality floor, then prompt caching,
                    then batch pricing. Each lever is priced on the result of the previous one.
                  </li>
                  <li>
                    Provider stacking rules prevent double counting — for example, Groq batch
                    pricing replaces prompt caching instead of stacking on it.
                  </li>
                  <li>
                    List prices in USD as of {pricingDate}. Estimates exclude taxes, negotiated
                    discounts, and separate tool or storage fees.
                  </li>
                  {report.totals.unpricedLines > 0 ? (
                    <li className="font-medium text-light-on-surface">
                      {report.totals.unpricedLines} of {report.totals.totalLines} lines use a
                      custom model without a deterministic price and are excluded from totals.
                    </li>
                  ) : null}
                </ul>
              </Card>
            </div>

            <section aria-labelledby="line-breakdown-heading" className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-mono text-mono-sm uppercase tracking-wide text-light-secondary">
                    Workload breakdown
                  </p>
                  <h2
                    id="line-breakdown-heading"
                    className="font-headline text-headline-md text-light-on-surface"
                  >
                    Line-by-line recommendations
                  </h2>
                </div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {report.totals.pricedLines} priced · {report.totals.unpricedLines} unpriced
                </p>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {report.lines.map((line, index) => (
                  <WorkloadLineResult key={line.id} line={line} index={index} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

export default Report
