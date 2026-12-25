import { useId, useRef, useState, type ReactNode } from 'react'
import { createMenu } from '../../../shared/menu'
import type { MenuItem } from '../../../shared/types'
import { Button, type ButtonProps } from './Button'
import { useDomEffect } from './useDomEffect'

export interface DropdownProps extends Omit<ButtonProps, 'onSelect' | 'onClick' | 'loading' | 'iconRight' | 'children'> {
  label: ReactNode
  items: readonly MenuItem[]
  onSelect?: (id: string) => void
}

export function Dropdown({ label, items, onSelect, variant = 'secondary', id, ...rest }: DropdownProps) {
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const latest = useRef(onSelect)
  const [open, setOpen] = useState(false)
  const base = useId()
  const buttonId = id ?? `${base}-button`

  useDomEffect(() => {
    latest.current = onSelect
  })
  useDomEffect(() => {
    const created = createMenu(button.current!, menu.current!, {
      onToggle: setOpen,
      onSelect: (chosen) => latest.current?.(chosen),
    })
    return () => created.destroy()
  }, [])

  return (
    <>
      <Button
        {...rest}
        ref={button}
        id={buttonId}
        variant={variant}
        iconRight={<span className="kl-chevron" />}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${base}-menu`}
      >
        {label}
      </Button>
      <div
        ref={menu}
        id={`${base}-menu`}
        className="kl-menu"
        role="menu"
        popover="auto"
        tabIndex={-1}
        aria-labelledby={buttonId}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            data-id={item.id}
            data-danger={item.danger ? '' : undefined}
            aria-disabled={item.disabled || undefined}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  )
}
