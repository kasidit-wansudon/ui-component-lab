import { useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { createTabs } from '../../../shared/tabs'
import { activeTab, type TabItem } from '../../../shared/types'
import { useDomEffect } from './useDomEffect'

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Name of the tab list for screen readers. */
  label: string
  items: readonly (TabItem & { content: ReactNode })[]
  /** Leave it out to let the component remember the tab. */
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
}

export function Tabs({ label, items, value, defaultValue, onChange, className, ...rest }: TabsProps) {
  const list = useRef<HTMLDivElement>(null)
  const control = useRef<ReturnType<typeof createTabs>>(null)
  const [own, setOwn] = useState(defaultValue)
  const base = useId()
  const active = activeTab(items, value ?? own)

  function select(index: number) {
    const { id } = items[index]!
    if (id === active) return
    setOwn(id)
    onChange?.(id)
  }
  const latest = useRef(select)

  useDomEffect(() => {
    latest.current = select
  })
  useDomEffect(() => {
    const created = createTabs(list.current!, (index) => latest.current(index))
    control.current = created
    return () => created.destroy()
  }, [])
  useDomEffect(() => control.current!.sync())

  return (
    <div {...rest} className={['kl-tabs', className].filter(Boolean).join(' ')}>
      <div ref={list} className="kl-tablist" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${base}-tab-${index}`}
            aria-controls={`${base}-panel-${index}`}
            aria-selected={item.id === active}
            tabIndex={item.id === active ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${base}-panel-${index}`}
          aria-labelledby={`${base}-tab-${index}`}
          tabIndex={0}
          hidden={item.id !== active}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
