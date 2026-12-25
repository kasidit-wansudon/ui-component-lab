import { float } from './float'

export interface MenuOptions {
  onToggle: (open: boolean) => void
  onSelect: (id: string) => void
}

const TYPING_PAUSE = 600

/** A button with a menu: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ */
export function createMenu(button: HTMLButtonElement, menu: HTMLElement, { onToggle, onSelect }: MenuOptions) {
  const listening = new AbortController()
  const { signal } = listening
  let release: (() => void) | undefined
  let typed = ''
  let typedAt = 0

  // Looked up every time: the component may add and remove items while the menu is open.
  const items = () => [...menu.querySelectorAll<HTMLElement>('[role=menuitem]')]

  function open(focus: 'first' | 'last' | 'menu') {
    if (!menu.matches(':popover-open')) {
      button.focus() // Safari does not do it on a click, and the focus has to come back here
      menu.showPopover()
      release = float(button, menu, 'bottom-start')
      onToggle(true)
    }
    const target = focus === 'menu' ? menu : items().at(focus === 'first' ? 0 : -1)
    target?.focus({ preventScroll: true })
  }

  // Makes the button belong to the popover. Otherwise a press on it would count as "outside", close the
  // menu, and the click that follows would open it again.
  button.popoverTargetElement = menu

  button.addEventListener(
    'click',
    (event) => {
      event.preventDefault() // the browser would toggle it too, but without a place and without focus
      if (menu.matches(':popover-open')) menu.hidePopover()
      else open(event.detail === 0 ? 'first' : 'menu') // 0: Enter or Space
    },
    { signal },
  )
  button.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      open(event.key === 'ArrowDown' ? 'first' : 'last')
    },
    { signal },
  )

  menu.addEventListener(
    'beforetoggle',
    (event) => {
      if ((event as ToggleEvent).newState !== 'closed') return
      release?.()
      release = undefined
      typed = ''
      onToggle(false)
    },
    { signal },
  )

  menu.addEventListener(
    'click',
    (event) => {
      const item = (event.target as Element).closest<HTMLElement>('[role=menuitem]')
      if (!item || item.ariaDisabled === 'true') return
      // Closed first, so that the focus is back on the button. If the choice opens a dialog, that is
      // where the dialog will return to.
      menu.hidePopover()
      onSelect(item.dataset.id!)
    },
    { signal },
  )

  menu.addEventListener(
    'keydown',
    (event) => {
      const all = items()
      const at = all.indexOf(document.activeElement as HTMLElement)
      let next: HTMLElement | undefined
      if (event.key === 'Tab') return menu.hidePopover() // back to the button; Tab goes on from there
      else if (event.key === 'ArrowDown') next = all[(at + 1) % all.length]
      else if (event.key === 'ArrowUp') next = all.at(at <= 0 ? -1 : at - 1)
      else if (event.key === 'Home') next = all[0]
      else if (event.key === 'End') next = all.at(-1)
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (event.key === ' ' && !typed) return // Space chooses, unless it is part of a name
        next = find(all, at, event.key.toLowerCase())
      } else return
      event.preventDefault()
      next?.focus()
    },
    { signal },
  )

  /** "d" goes to the next item with d, "de" to the first with de, "dd" from one d to the next. */
  function find(all: HTMLElement[], at: number, key: string) {
    const now = Date.now()
    typed = now - typedAt < TYPING_PAUSE ? typed + key : key
    typedAt = now
    const same = [...typed].every((letter) => letter === typed[0])
    const wanted = same ? key : typed
    const from = same ? at + 1 : Math.max(at, 0)
    return [...all.slice(from), ...all.slice(0, from)].find((item) =>
      item.textContent!.trim().toLowerCase().startsWith(wanted),
    )
  }

  // The item with the focus can disappear while the menu is open. The focus would fall to the page and
  // the keys would do nothing any more.
  const observer = new MutationObserver(() => {
    if (menu.matches(':popover-open') && document.activeElement === document.body) menu.focus()
  })
  observer.observe(menu, { childList: true })

  return {
    destroy() {
      listening.abort()
      observer.disconnect()
      if (!release) return
      release()
      if (menu.matches(':popover-open')) menu.hidePopover()
      onToggle(false)
    },
  }
}
