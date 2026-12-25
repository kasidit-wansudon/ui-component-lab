import { onActivated, onBeforeUnmount, onDeactivated, onMounted } from 'vue'

/**
 * Runs `start` when the component comes onto the page and what it returns when it goes. <KeepAlive>
 * takes a component off the page without unmounting it, and the browser closes its dialogs and
 * popovers then without telling anybody.
 */
export function whileOnPage(start: () => () => void) {
  let stop: (() => void) | undefined
  const begin = () => void (stop ??= start())
  const end = () => {
    stop?.()
    stop = undefined
  }
  onMounted(begin)
  onActivated(begin)
  onBeforeUnmount(end)
  onDeactivated(end)
}
