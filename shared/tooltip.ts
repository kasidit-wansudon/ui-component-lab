import { float } from './float'

const BEFORE_SHOW = 400
// Long enough to cross the gap between the element and its tooltip: WCAG 1.4.13 wants it hoverable.
const BEFORE_HIDE = 150

let current: (() => void) | undefined

/** `wrapper` holds the described element first and the tooltip after it. */
export function createTooltip(wrapper: HTMLElement, tip: HTMLElement) {
  const target = wrapper.firstElementChild === tip ? null : wrapper.firstElementChild
  const listening = new AbortController()
  const { signal } = listening
  let timer: number | undefined
  let release: (() => void) | undefined

  // Added to a description that is there already, for example an error message of a field.
  const described = target?.getAttribute('aria-describedby')
  target?.setAttribute('aria-describedby', described ? `${described} ${tip.id}` : tip.id)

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
      hide()
      if (described) target?.setAttribute('aria-describedby', described)
      else target?.removeAttribute('aria-describedby')
    },
  }
}
