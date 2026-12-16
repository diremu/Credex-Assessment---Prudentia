import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

export type CardVariant = 'outlined' | 'dark' | 'subtle'

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  variant?: CardVariant
  as?: 'div' | 'article' | 'section'
}

const variantClasses: Record<CardVariant, string> = {
  outlined: 'border-light-outline-variant bg-light-surface-container-lowest',
  dark: 'border-ink-navy bg-ink-navy text-light-inverse-on-surface',
  subtle: 'border-light-outline-variant bg-light-surface-container-low',
}

export function Card({ variant = 'outlined', as: Component = 'div', className, ...props }: CardProps) {
  return (
    <Component
      className={cn('rounded-lg border p-card-pad shadow-sm', variantClasses[variant], className)}
      {...props}
    />
  )
}
