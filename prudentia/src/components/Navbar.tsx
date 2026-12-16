import { Logo } from './brand/Logo'
import { ButtonLink } from './ui/ButtonLink'
import { cn } from '../lib/cn'

const navLinks = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Savings levers', href: '/#savings-levers' },
  { label: 'Sample report', href: '/#sample-report' },
]

export function Navbar() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface"
    >
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-gutter-lg px-page-margin-mobile md:px-page-margin">
        <Logo />

        <div className="hidden items-center gap-gutter-lg md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-xs font-label text-label-md text-light-on-surface-variant transition-colors duration-state-change hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              {link.label}
            </a>
          ))}
        </div>

        <ButtonLink to="/optimize" className={cn('px-gutter-md')}>
          Reduce my bill
        </ButtonLink>
      </div>
    </nav>
  )
}

export default Navbar
