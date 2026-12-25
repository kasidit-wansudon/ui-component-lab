/** Arrow keys and the moving line of a tab list. Which tab is selected stays with the component. */
export function createTabs(list: HTMLElement, onSelect: (index: number) => void) {
  const listening = new AbortController()
  const tabs = () => [...list.querySelectorAll<HTMLButtonElement>('[role=tab]')]

  list.addEventListener(
    'keydown',
    (event) => {
      const all = tabs()
      const usable = all.filter((tab) => !tab.disabled)
      const at = usable.indexOf(event.target as HTMLButtonElement)
      if (at < 0) return
      const forward = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
      const backward = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
      let next: HTMLButtonElement | undefined
      if (event.key === forward) next = usable[(at + 1) % usable.length]
      else if (event.key === backward) next = usable.at(at - 1)
      else if (event.key === 'Home') next = usable[0]
      else if (event.key === 'End') next = usable.at(-1)
      if (!next) return
      event.preventDefault()
      next.focus()
      onSelect(all.indexOf(next))
    },
    { signal: listening.signal },
  )

  function sync() {
    for (const tab of tabs()) {
      if (observed.has(tab)) continue // observing twice reports again, without end
      observed.add(tab)
      observer.observe(tab)
    }
    const tab = list.querySelector<HTMLElement>('[aria-selected=true]')
    list.style.setProperty('--kl-x', `${tab?.offsetLeft ?? 0}px`)
    list.style.setProperty('--kl-width', `${tab?.offsetWidth ?? 0}px`)
  }

  // Fonts that load late and labels that change move the tabs without any change of the selection.
  const observer = new ResizeObserver(sync)
  const observed = new WeakSet<Element>()
  observer.observe(list)

  return {
    sync,
    destroy() {
      listening.abort()
      observer.disconnect()
    },
  }
}
