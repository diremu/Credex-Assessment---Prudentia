import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { CheckIcon, ChevronDownIcon } from '../icons'

export interface SelectOption {
  value: string
  label: string
  /** Optional supporting line shown under the label in the menu and below the trigger. */
  description?: string
}

export interface SelectProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
}

/**
 * Styled listbox dropdown (WAI-ARIA select-only combobox pattern).
 *
 * - Focus stays on the trigger; arrow keys move the active option.
 * - Options can carry a one-line description, shown in the menu and under
 *   the trigger once selected.
 * - Closes on outside click, Escape, Tab or selection.
 */
export function Select({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  className,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined

  function openList() {
    if (disabled) return
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setOpen(true)
  }

  function commit(index: number) {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const active = listRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    )
    active?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((current) => (current + delta + options.length) % options.length)
      return
    }

    if (!open) return

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      commit(activeIndex)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const activeOption = open ? options[activeIndex] : undefined
  const activeOptionId = activeOption ? `${listboxId}-option-${activeIndex}` : undefined

  let triggerContent: ReactNode = (
    <span className="truncate text-light-on-surface-variant">{placeholder}</span>
  )
  if (selected) {
    triggerContent = <span className="truncate text-light-on-surface">{selected.label}</span>
  }

  return (
    <div ref={rootRef} className={className}>
      <div className="relative">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open ? activeOptionId : undefined}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex min-h-11 w-full items-center justify-between gap-gutter-sm rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm text-left font-body text-body-md text-light-on-surface transition-colors duration-state-change hover:border-light-outline focus-visible:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/25 disabled:cursor-not-allowed disabled:opacity-50',
            open && 'border-light-primary ring-2 ring-light-primary/25',
          )}
        >
          {triggerContent}
          <ChevronDownIcon
            size={18}
            className={cn(
              'shrink-0 text-light-on-surface-variant transition-transform duration-150',
              open && 'rotate-180',
            )}
          />
        </button>

        {open ? (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={ariaLabelledBy}
            aria-label={ariaLabelledBy ? undefined : placeholder}
            className="absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xs shadow-lg ring-1 ring-light-on-surface/5"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === activeIndex
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  data-option-index={index}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commit(index)}
                  className={cn(
                    'flex cursor-pointer items-start justify-between gap-gutter-sm rounded-sm px-gutter-sm py-gutter-sm font-body text-body-md transition-colors duration-state-change',
                    isActive && 'bg-light-secondary-container',
                    isSelected ? 'text-light-primary' : 'text-light-on-surface',
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className={cn(isSelected && 'font-semibold')}>{option.label}</span>
                    {option.description ? (
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                  {isSelected ? (
                    <CheckIcon size={16} className="mt-1 shrink-0 text-light-primary" />
                  ) : null}
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>

      {selected?.description ? (
        <p className="mt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
          {selected.description}
        </p>
      ) : null}
    </div>
  )
}
