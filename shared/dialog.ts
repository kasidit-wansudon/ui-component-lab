import type { CloseReason } from './types'

export interface DialogOptions {
  dismissible: () => boolean
  /** The user wants to leave. The dialog stays open until `sync(false)`. */
  onAsk: (reason: CloseReason) => void
}

/**
 * Ties a native <dialog> to the state of a component. The browser gives us the top layer, the focus
 * trap and the way back to the last focus; this file covers where it does not wait for the component.
 */
export function createDialog(dialog: HTMLDialogElement, { dismissible, onAsk }: DialogOptions) {
  const listening = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void) =>
    dialog.addEventListener(type, run, { signal: listening.signal })
  let wanted = false
  let pressed: EventTarget | null = null
  let released: EventTarget | null = null

  function show() {
    // Hiding the scrollbar of the page must not move the page; style.css keeps its place free.
    dialog.toggleAttribute('data-gutter', window.innerWidth > document.documentElement.clientWidth)
    dialog.showModal()
    // The browser would take the first button, which is "Close". React swallows the autofocus attribute.
    const first = dialog.querySelector<HTMLElement>('[data-autofocus], [autofocus]')
    ;(first ?? (dialog.firstElementChild as HTMLElement | null))?.focus()
  }

  on('cancel', (event) => {
    if (event.target !== dialog) return // a file input inside sends `cancel` too, and that one bubbles
    event.preventDefault()
    if (dismissible()) onAsk('escape')
  })

  on('close', (event) => {
    // Browsers let nobody hold a user: the second Escape in a row closes without asking.
    if (event.target !== dialog || !wanted || dialog.open) return
    show()
    if (dismissible()) onAsk('escape')
  })

  // A click counts as "outside" only if it began and ended there. Marking text in a field and letting
  // go outside ends with a click on the dialog as well.
  on('pointerdown', (event) => (pressed = event.target))
  on('pointerup', (event) => (released = event.target))
  on('click', (event) => {
    if (event.target === dialog && pressed === dialog && released === dialog && dismissible()) onAsk('backdrop')
  })

  return {
    sync(open: boolean) {
      wanted = open
      if (open && !dialog.open) show()
      else if (!open && dialog.open) dialog.close()
    },
    /** Call it while the dialog is still in the document: only then does the focus go back. */
    destroy() {
      wanted = false
      listening.abort()
      if (dialog.open) dialog.close()
    },
  }
}
