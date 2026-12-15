import { IconBase, type IconComponentProps } from './IconBase'

export function ClockIcon(props: IconComponentProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </IconBase>
  )
}
