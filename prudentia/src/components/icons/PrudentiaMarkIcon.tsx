import { IconBase, type IconComponentProps } from './IconBase'

/** Prudentia brand mark: a stylised dollar/ledger glyph. */
export function PrudentiaMarkIcon({ strokeWidth = 2.2, ...props }: IconComponentProps) {
  return (
    <IconBase strokeWidth={strokeWidth} {...props}>
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </IconBase>
  )
}
