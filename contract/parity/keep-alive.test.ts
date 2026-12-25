import { expect, test } from 'vitest'
import { createApp, defineComponent, h, KeepAlive, nextTick, ref } from 'vue'
import { page, userEvent } from 'vitest/browser'
import { Button, Dropdown, Modal, Tooltip } from '../../packages/ui-vue/src/index'
import '../../shared/public/style.css'

// Vue only: React's <Activity> stops and starts effects by itself, which the contract covers with StrictMode.
test('<KeepAlive> may take a page away while something is open, and everything works when it is back', async () => {
  const shown = ref(true)
  const open = ref(false)
  const Page = defineComponent(() => () => [
    h(Tooltip, { text: 'Saves the file' }, () => h(Button, () => 'Save')),
    h(Dropdown, { label: 'Actions', items: [{ id: 'edit', label: 'Edit' }] }),
    h(Modal, { open: open.value, title: 'Sure?', 'onUpdate:open': (now: boolean) => (open.value = now) }, () => 'Text'),
  ])
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp(() => h(KeepAlive, () => (shown.value ? h(Page) : h('p', 'Other page'))))
  app.mount(root)
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
  const visit = async (back: boolean) => {
    shown.value = back
    await nextTick()
  }
  const button = (name: string) => page.getByRole('button', { name })

  await userEvent.keyboard('{Tab}')
  expect(find('[role=tooltip]').matches(':popover-open')).toBe(true)
  await visit(false)
  await visit(true)
  find('.kl-tooltip-anchor button').focus()
  expect(find('[role=tooltip]').matches(':popover-open')).toBe(true)

  await button('Actions').click()
  await visit(false)
  await visit(true)
  await expect.element(button('Actions')).toHaveAttribute('aria-expanded', 'false')
  await button('Actions').click()
  expect(find('[role=menu]').matches(':popover-open')).toBe(true)
  await userEvent.keyboard('{Escape}')

  open.value = true
  await nextTick()
  await visit(false)
  await visit(true)
  expect(find('dialog').matches(':modal')).toBe(true)

  await visit(false)
  open.value = false // the page changed its mind while nobody saw it
  await nextTick()
  open.value = true
  await nextTick()
  await visit(true)
  expect(find('dialog').matches(':modal')).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => find('dialog').matches('[open]')).toBe(false)
  app.unmount()
  root.remove()
})
