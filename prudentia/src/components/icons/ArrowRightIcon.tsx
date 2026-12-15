import { IconBase, type IconComponentProps } from './IconBase'

export function ArrowRightIcon(props: IconComponentProps) {
  return (
    <IconBase {...props}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </IconBase>
  )
}
