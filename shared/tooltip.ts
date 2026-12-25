import { float } from './float'

const BEFORE_SHOW = 400
// Long enough to cross the gap between the element and its tooltip: WCAG 1.4.13 wants it hoverable.
const BEFORE_HIDE = 150

let current: (() => void) | undefined

/** `wrapper` holds the described element first and the tooltip after it. */
export function createTooltip(wrapper: HTMLElement, tip: HTMLElement) {
  let target: Element | null = null
  const listening = new AbortController()
  const { signal } = listening
  let timer: number | undefined
  let release: (() => void) | undefined

  const descriptions = () => target?.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []

  /** Added to a description that is there already, for example an error message of a field. */
  function describe() {
    const first = wrapper.firstElementChild === tip ? null : wrapper.firstElementChild
    if (first !== target) hide()
    target = first
    if (!descriptions().includes(tip.id)) target?.setAttribute('aria-describedby', [...descriptions(), tip.id].join(' '))
  }

  // The component inside may exchange its element or its description without telling anybody.
  const observer = new MutationObserver(describe)
  observer.observe(wrapper, { childList: true, subtree: true, attributeFilter: ['aria-describedby'] })
  describe()

  function hide() {
    clearTimeout(timer)
    if (!release) return
    release()
    release = undefined
    current = undefined
    document.removeEventListener('keydown', onEscape, true)
    if (tip.isConnected) tip.hidePopover()
  }

  function show() {
    clearTimeout(timer)
    if (release || !target || !tip.textContent) return
    current?.() // never two at a time
    current = hide
    tip.showPopover()
    release = float(target, tip, 'top')
    document.addEventListener('keydown', onEscape, true)
  }

  // Takes the key away from everybody else: a dialog around it must stay open.
  function onEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    hide()
  }

  const later = (run: () => void, wait: number) => {
    clearTimeout(timer)
    timer = window.setTimeout(run, wait)
  }

  wrapper.addEventListener('pointerenter', (event) => event.pointerType !== 'touch' && later(show, BEFORE_SHOW), { signal })
  wrapper.addEventListener('pointerleave', () => later(hide, BEFORE_HIDE), { signal })
  wrapper.addEventListener('pointerdown', (event) => event.target !== tip && hide(), { signal })
  wrapper.addEventListener('focusin', (event) => (event.target as Element).matches(':focus-visible') && show(), { signal })
  wrapper.addEventListener('focusout', hide, { signal })

  return {
    destroy() {
      listening.abort()
      observer.disconnect()
      hide()
      const others = descriptions().filter((id) => id !== tip.id)
      if (others.length) target?.setAttribute('aria-describedby', others.join(' '))
      else target?.removeAttribute('aria-describedby')
    },
  }
}
