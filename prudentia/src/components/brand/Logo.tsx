import { cn } from '../../lib/cn'
import { PrudentiaMarkIcon } from '../icons'

export interface LogoProps {
  href?: string
  className?: string
}

export function Logo({ href = '/', className }: LogoProps) {
  return (
    <a
      href={href}
      className={cn(
        'flex shrink-0 items-center gap-gutter-sm rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
        className,
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-light-primary text-light-on-primary">
        <PrudentiaMarkIcon size={16} />
      </span>
      <span className="font-headline text-title-md text-light-on-surface">Prudentia</span>
    </a>
  )
}
