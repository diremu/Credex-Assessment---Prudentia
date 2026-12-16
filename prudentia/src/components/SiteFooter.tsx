import type { ReactNode } from 'react'

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-5xl flex-col gap-gutter-sm px-page-margin-mobile py-gutter-xl md:flex-row md:items-center md:justify-between md:px-page-margin">
      <p className="font-body text-body-sm text-light-on-surface-variant">
        Prudentia by Meterline · Prices checked December 2026
      </p>
      <p className="font-mono text-mono-sm text-light-on-surface-variant">
        Deterministic pricing · No login required
      </p>
    </footer>
  )
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-svh flex-col bg-light-surface">{children}</div>
}
