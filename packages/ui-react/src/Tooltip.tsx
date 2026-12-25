import { useId, useRef, type ReactElement } from 'react'
import { createTooltip } from '../../../shared/tooltip'
import { useDomEffect } from './useDomEffect'

export interface TooltipProps {
  text: string
  /** One element that can have the focus. */
  children: ReactElement
}

export function Tooltip({ text, children }: TooltipProps) {
  const wrapper = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)

  useDomEffect(() => {
    const created = createTooltip(wrapper.current!, tip.current!)
    return () => created.destroy()
  }, [])

  return (
    <span ref={wrapper} className="kl-tooltip-anchor">
      {children}
      <span ref={tip} id={useId()} className="kl-tooltip" role="tooltip" popover="manual">
        {text}
      </span>
    </span>
  )
}
