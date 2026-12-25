import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { button, find, painted, press, show, until } from './page'
import { el } from './scene'

const isOpen = (at = 0) => document.querySelectorAll('[role=tooltip]')[at]!.matches(':popover-open')
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))
const tip = (text: string, ...children: Parameters<typeof el>[2][]) => el('Tooltip', { text }, ...children)

test('describes the element and keeps the description it had', async () => {
  show(() => [el('p', { id: 'error' }, 'Too short'), tip('At least 8 letters', el('input', { id: 'password', 'aria-describedby': 'error' }))])
  const ids = find('#password').getAttribute('aria-describedby')!.split(' ')
  expect(ids.map((id) => document.getElementById(id)!.textContent)).toEqual(['Too short', 'At least 8 letters'])
})

test('shows at once for the keyboard and after a pause for the mouse', async () => {
  show(() => [tip('Saves the file', el('Button', {}, 'Save')), el('Button', {}, 'Other')])
  await press('{Tab}')
  expect(isOpen()).toBe(true)
  await press('{Tab}')
  expect(isOpen()).toBe(false)
  await userEvent.hover(button('Save'))
  expect(isOpen()).toBe(false)
  await until(() => expect(isOpen()).toBe(true))
  await userEvent.hover(button('Other'))
  await until(() => expect(isOpen()).toBe(false))
})

test('the mouse may move onto the tooltip', async () => {
  show(() => [el('div', { id: 'middle' }, tip('Copy me', el('Button', {}, 'Info')))])
  find('#middle').style.cssText = 'padding: 200px'
  await userEvent.hover(button('Info'))
  await until(() => expect(isOpen()).toBe(true))
  // Across the gap: out of the button, a moment over nothing, onto the tooltip.
  const wrapper = find('.kl-tooltip-anchor')
  wrapper.dispatchEvent(new PointerEvent('pointerleave'))
  await sleep(50)
  wrapper.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
  await sleep(250)
  expect(isOpen()).toBe(true)
})

test('stays inside the window at its edge', async () => {
  show(() => [el('div', { id: 'edge' }, tip('Two words more than fit beside the button', el('Button', {}, 'Info')))])
  find('#edge').style.cssText = 'position: fixed; right: 0; top: 0'
  await press('{Tab}')
  await painted()
  const { left, right, top, width } = find('[role=tooltip]').getBoundingClientRect()
  expect(width).toBeGreaterThan(200) // not squeezed into the corner
  expect(right).toBeLessThanOrEqual(innerWidth)
  expect(left).toBeGreaterThanOrEqual(0)
  expect(top).toBeGreaterThanOrEqual(find('button').getBoundingClientRect().bottom) // no room above
})

test('only one at a time', async () => {
  show(() => [tip('First', el('Button', {}, 'One')), tip('Second', el('Button', {}, 'Two'))])
  await press('{Tab}')
  await userEvent.hover(button('Two'))
  await until(() => expect(isOpen(1)).toBe(true))
  expect(isOpen(0)).toBe(false)
})

test('explains a disabled button too', async () => {
  show(() => [tip('Only for owners', el('Button', { disabled: true }, 'Delete'))])
  await userEvent.hover(find('button'), { force: true })
  await until(() => expect(isOpen()).toBe(true))
})

test('a finger does not leave a tooltip behind', async () => {
  show(() => [tip('Saves the file', el('Button', {}, 'Save'))])
  find('.kl-tooltip-anchor').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }))
  await sleep(600)
  expect(isOpen()).toBe(false)
})

test('Escape hides the tooltip and leaves the dialog around it open', async () => {
  const onClose = vi.fn()
  show(() => [el('Modal', { open: true, title: 'Settings', onClose }, tip('Saves the file', el('Button', {}, 'Save')))])
  await until(() => expect(document.activeElement!.className).toBe('kl-panel'))
  await press('{Tab}{Tab}')
  expect(isOpen()).toBe(true)
  const elsewhere = vi.fn()
  window.addEventListener('keydown', elsewhere)
  await press('{Escape}')
  window.removeEventListener('keydown', elsewhere)
  await painted()
  expect(isOpen()).toBe(false)
  expect(onClose).not.toHaveBeenCalled()
  expect(elsewhere).not.toHaveBeenCalled()
  await press('{Escape}')
  await until(() => expect(onClose).toHaveBeenCalledTimes(1))
})

test('removed while it waits or shows, it leaves nothing behind', async () => {
  const errors = vi.fn()
  window.addEventListener('error', errors)
  const { unmount } = show(() => [tip('Saves the file', el('Button', {}, 'Save'))])
  await userEvent.hover(button('Save'))
  unmount()
  await sleep(500)
  expect(document.querySelector('[role=tooltip]')).toBeNull()
  expect(errors).not.toHaveBeenCalled()
  window.removeEventListener('error', errors)
})

test('follows when the element inside is replaced or gets another description', async () => {
  const { set } = show<{ saved: boolean; error?: string }>(
    ({ saved, error }) => [
      el('p', { id: 'late' }, 'Offline'),
      tip('Explains it', saved ? el('a', { href: '#', id: 'link' }, 'Open') : el('Button', { 'aria-describedby': error }, 'Save')),
    ],
    { saved: false },
  )
  const descriptions = (selector: string) =>
    find(selector).getAttribute('aria-describedby')?.split(' ').map((id) => document.getElementById(id)!.textContent)
  set({ error: 'late' })
  await until(() => expect(descriptions('button')).toEqual(['Offline', 'Explains it']))
  set({ saved: true })
  await until(() => expect(descriptions('#link')).toEqual(['Explains it']))
  await press('{Tab}')
  expect(isOpen()).toBe(true)
  await painted()
  const { left, bottom } = find('[role=tooltip]').getBoundingClientRect()
  const link = find('#link').getBoundingClientRect()
  expect(Math.abs(bottom - link.top) < 20 || Math.abs(find('[role=tooltip]').getBoundingClientRect().top - link.bottom) < 20).toBe(true)
  expect(left).toBeGreaterThan(0)
  find('#link').blur()
  await userEvent.hover(find('#link'))
  await until(() => expect(isOpen()).toBe(true))
  set({ saved: false })
  await until(() => expect(isOpen()).toBe(false)) // it does not point at an element that is gone
})

test('without a text there is nothing to show', async () => {
  show(() => [tip('', el('Button', {}, 'Save'))])
  await press('{Tab}')
  await painted()
  expect(isOpen()).toBe(false)
})
