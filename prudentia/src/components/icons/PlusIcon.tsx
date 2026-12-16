import { IconBase, type IconComponentProps } from './IconBase'

export function PlusIcon(props: IconComponentProps) {
  return (
    <IconBase {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </IconBase>
  )
}
