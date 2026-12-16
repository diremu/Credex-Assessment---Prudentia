import type { ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import type { ButtonVariant } from './Button'

export interface ButtonLinkProps extends Omit<ComponentPropsWithoutRef<'a'>, 'href'> {
  variant?: ButtonVariant
  /** Internal route rendered with react-router's Link. */
  to?: string
  /** External or hash link rendered as a plain anchor. */
  href?: string
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-xl py-gutter-sm',
  secondary:
    'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low px-gutter-md py-gutter-sm',
  ghost: 'px-gutter-sm text-light-primary hover:underline',
  inverse:
    'bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low px-gutter-xl py-gutter-sm',
}

export function ButtonLink({
  variant = 'primary',
  className,
  to,
  href,
  ...props
}: ButtonLinkProps) {
  const classes = cn(
    'inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-sm font-label text-label-lg transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
    variantClasses[variant],
    className,
  )

  if (to !== undefined) {
    return <Link to={to} className={classes} {...props} />
  }

  return <a href={href} className={classes} {...props} />
}
