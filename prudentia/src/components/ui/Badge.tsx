import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

export type BadgeVariant = 'success' | 'warning' | 'neutral'

export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  variant?: BadgeVariant
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-light-secondary-container text-light-on-secondary-container',
  warning: 'bg-amber-container text-on-amber-container',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
}

export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  )
}
