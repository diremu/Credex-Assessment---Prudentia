import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { ProgressSteps } from '../components/ProgressSteps'
import { SiteFooter } from '../components/SiteFooter'
import { WorkloadLineCard } from '../components/optimize/WorkloadLineCard'
import { ArrowRightIcon, PlusIcon, SparklesIcon } from '../components/icons'
import { Button } from '../components/ui/Button'
import { ButtonLink } from '../components/ui/ButtonLink'
import { Card } from '../components/ui/Card'
import { cn } from '../lib/cn'
import { getDeviceId } from '../lib/deviceId'
import { extractWorkloadLines, GeminiError } from '../lib/gemini'
import { useCatalogStore } from '../store/catalogStore'
import { useWorkloadStore } from '../store/workloadStore'

const INTAKE_MAX_LENGTH = 1500

type IntakeTone = 'info' | 'success' | 'error'

interface IntakeMessage {
  tone: IntakeTone
  text: string
}

const messageClasses: Record<IntakeTone, string> = {
  info: 'border-amber-warning/30 bg-amber-container text-on-amber-container',
  success:
    'border-light-secondary/30 bg-light-secondary-container text-light-on-secondary-container',
  error:
    'border-light-error/30 bg-light-error-container text-light-on-error-container',
}

export function Optimize() {
  const navigate = useNavigate()
  const lines = useWorkloadStore((state) => state.lines)
  const addLine = useWorkloadStore((state) => state.addLine)
  const replaceLines = useWorkloadStore((state) => state.replaceLines)
  const updateLine = useWorkloadStore((state) => state.updateLine)
  const removeLine = useWorkloadStore((state) => state.removeLine)
  const syncWithCatalog = useWorkloadStore((state) => state.syncWithCatalog)

  const catalog = useCatalogStore((state) => state.catalog)
  const catalogStatus = useCatalogStore((state) => state.status)
  const catalogError = useCatalogStore((state) => state.error)
  const loadCatalog = useCatalogStore((state) => state.loadCatalog)

  const [intakeText, setIntakeText] = useState('')
  const [isExtracting, setIsExtracting] = useState(false)
  const [intakeMessage, setIntakeMessage] = useState<IntakeMessage | null>(null)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1)
  const describeRef = useRef<HTMLDivElement>(null)
  const reviewRef = useRef<HTMLElement>(null)
  const visibleSections = useRef({ describe: false, review: false })

  useEffect(() => {
    if (!catalog) void loadCatalog()
  }, [catalog, loadCatalog])

  useEffect(() => {
    if (catalog) syncWithCatalog(catalog)
  }, [catalog, syncWithCatalog])

  useEffect(() => {
    const describe = describeRef.current
    const review = reviewRef.current
    if (!describe || !review) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === describe) visibleSections.current.describe = entry.isIntersecting
          if (entry.target === review) visibleSections.current.review = entry.isIntersecting
        }
        if (visibleSections.current.review) setCurrentStep(2)
        else if (visibleSections.current.describe) setCurrentStep(1)
      },
      { rootMargin: '-80px 0px -55% 0px', threshold: 0 },
    )

    observer.observe(describe)
    observer.observe(review)
    return () => observer.disconnect()
  }, [catalog])

  if (!catalog) {
    return (
      <div className="flex min-h-svh flex-col bg-light-surface">
        <Navbar />
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin-mobile py-gutter-md md:px-page-margin">
          <Card as="section" className="flex flex-col items-start gap-gutter-sm">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Describe your workload
            </h1>
            {catalogStatus === 'error' ? (
              <>
                <p role="alert" className="font-body text-body-sm text-light-on-error-container">
                  Could not load the model catalog.{catalogError ? ` ${catalogError}` : ''}
                </p>
                <Button onClick={() => void loadCatalog()}>Try again</Button>
              </>
            ) : (
              <p role="status" className="font-body text-body-sm text-light-on-surface-variant">
                Loading model catalog…
              </p>
            )}
          </Card>
        </main>
        <SiteFooter />
      </div>
    )
  }

  function handleStepSelect(step: 1 | 2 | 3) {
    if (step === 3) {
      navigate('/report')
      return
    }

    const section = document.getElementById(step === 1 ? 'Describe' : 'Review')
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    section.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  async function handleExtract() {
    if (!catalog) return
    const description = intakeText.trim()

    if (!description) {
      setIntakeMessage({ tone: 'error', text: 'Describe your workload before extracting.' })
      return
    }

    setIsExtracting(true)
    setIntakeMessage(null)

    try {
      const result = await extractWorkloadLines({
        text: description,
        deviceId: getDeviceId(),
        catalog,
      })
      replaceLines(result.lines, catalog)
      setIntakeMessage({
        tone: 'success',
        text: `Extracted ${result.lines.length} workload ${result.lines.length === 1 ? 'line' : 'lines'}. Review the amber inferred values below and edit anything that is off. ${result.remaining} of ${result.limit} AI extractions left this hour.`,
      })
    } catch (error) {
      const text =
        error instanceof GeminiError
          ? error.message
          : 'Something went wrong while extracting workload lines. Try again.'
      setIntakeMessage({ tone: 'error', text })
    } finally {
      setIsExtracting(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-light-surface">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin-mobile py-gutter-md md:px-page-margin">
        <div className="sticky top-16 z-20 -mx-page-margin-mobile border-b border-light-outline-variant bg-light-surface/95 px-page-margin-mobile py-gutter-sm backdrop-blur md:-mx-page-margin md:px-page-margin">
          <ProgressSteps current={currentStep} onStepSelect={handleStepSelect} />
        </div>

        <div className="flex scroll-mt-36 flex-col gap-gutter-xs" id="Describe">
          <h1 className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
            Describe your workload
          </h1>
          <p className="max-w-2xl font-body text-body-md text-light-on-surface-variant">
            We want to understand what goes on with our team so we know where and how to trim.
          </p>
        </div>

        <div ref={describeRef}>
          <Card as="section" aria-labelledby="intake-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-sm uppercase tracking-wide text-light-secondary">
              Workflow Description
            </p>
            <h2 id="intake-heading" className="font-headline text-headline-md text-light-on-surface">
              Describe it the way you would to an intern
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Mention which models you use, how many requests, roughly how long prompts and
              responses are, and whether the job can wait.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="intake-text" className="sr-only">
              Describe your LLM workload in plain English
            </label>
            <textarea
              id="intake-text"
              rows={4}
              maxLength={INTAKE_MAX_LENGTH}
              value={intakeText}
              onChange={(event) => {
                setIntakeText(event.target.value)
                if (intakeMessage) setIntakeMessage(null)
              }}
              placeholder='We run a UI design bot using GPT-4o and maybe about 100k tokens in chat for a month. We also run a nightly bot that tags 200k tickets per month.'
              className="w-full resize-y rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/25"
            />
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                AI extraction runs through the Prudentia backend, so no API key is stored in your
                browser. It only turns this into structured lines and never calculates prices.
              </p>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {intakeText.length}/{INTAKE_MAX_LENGTH}
              </span>
            </div>
          </div>

          {intakeMessage ? (
            <div
              role={intakeMessage.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'rounded-sm border px-gutter-md py-gutter-sm font-body text-body-sm',
                messageClasses[intakeMessage.tone],
              )}
            >
              {intakeMessage.text}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-gutter-md">
            <Button
              onClick={handleExtract}
              disabled={isExtracting || intakeText.trim().length === 0}
              aria-busy={isExtracting}
            >
              <SparklesIcon size={16} />
              {isExtracting ? 'Extracting…' : 'Extract workload with AI'}
            </Button>
            <a
              href="#Review"
              onClick={(event) => {
                event.preventDefault()
                handleStepSelect(2)
              }}
              className="inline-flex min-h-11 items-center rounded-sm px-gutter-sm font-label text-label-md text-light-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              Or fill in the lines manually
            </a>
          </div>
          </Card>
        </div>

        <section
          id="Review"
          ref={reviewRef}
          aria-labelledby="review-heading"
          className="flex scroll-mt-36 flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-mono text-mono-sm uppercase tracking-wide text-light-secondary">
                Step 2 · Review
              </p>
              <h2 id="review-heading" className="font-headline text-headline-md text-light-on-surface">
                Review workload lines
              </h2>
              <p className="max-w-2xl font-body text-body-sm text-light-on-surface-variant">
                The models you use, how frequently and heavily you use them, and how long your prompts and responses are.
              </p>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {lines.length} workload {lines.length === 1 ? 'line' : 'lines'}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {lines.map((line, index) => (
              <WorkloadLineCard
                key={line.id}
                catalog={catalog}
                line={line}
                index={index}
                canRemove={lines.length > 1}
                onUpdate={(patch) => updateLine(line.id, patch)}
                onRemove={() => removeLine(line.id)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => addLine(catalog)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-gutter-sm rounded-lg border border-dashed border-light-outline bg-transparent px-gutter-md py-gutter-md font-label text-label-lg text-light-primary transition-colors duration-state-change hover:bg-light-secondary-container/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <PlusIcon size={18} />
            Add another workload line
          </button>
        </section>

        <div className="">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest/95 p-card-pad-sm shadow-md backdrop-blur">
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {lines.length} {lines.length === 1 ? 'workload line' : 'workload lines'}
            </p>
            <ButtonLink to="/report">
              Calculate my savings
              <ArrowRightIcon size={16} />
            </ButtonLink>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

export default Optimize
