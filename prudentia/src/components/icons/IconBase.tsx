import type { ReactNode, SVGProps } from 'react'

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Width and height in pixels. Defaults to 20. */
  size?: number | string
  /** Accessible name. Omit for decorative icons. */
  label?: string
  children: ReactNode
}

export type IconComponentProps = Omit<IconProps, 'children'>

/**
 * Shared SVG wrapper for every icon in the app.
 *
 * - Inherits color from the parent via `currentColor`.
 * - Decorative by default (`aria-hidden`); pass `label` for meaningful icons.
 * - Accepts every native SVG prop so sizing/styling can be overridden per use.
 */
export function IconBase({ size = 20, label, children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}
