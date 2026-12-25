import { describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { button, find, focused, painted, press, show, until } from './page'
import { el, type Scene } from './scene'

interface State {
  open: boolean
  inner?: boolean
  mounted?: boolean
}

const openDialogs = () => document.querySelectorAll('dialog[open]').length

/** Mouse without Playwright's checks, because these tests press on things that are covered on purpose. */
function mouse(type: string, target: Element) {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true }))
}

for (const kind of ['Modal', 'Drawer']) {
  describe(kind, () => {
    const scene =
      (more: Record<string, unknown> = {}, onClose?: (reason: string) => void): Scene<State> =>
      ({ open }, set) => [
        el('Button', { onClick: () => set({ open: true }) }, 'Open'),
        el(
          kind,
          {
            open,
            title: 'Delete the invoice?',
            onClose: (reason: string) => {
              onClose?.(reason)
              set({ open: false })
            },
            footer: [el('Button', { onClick: () => set({ open: false }) }, 'Cancel')],
            ...more,
          },
          el('input', { id: 'field' }),
        ),
      ]

    test('takes the focus, has a name, and gives the focus back', async () => {
      show(scene(), { open: false })
      await button('Open').click()
      await until(() => expect(document.activeElement!.className).toBe('kl-panel'))
      const dialog = find('dialog')
      expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Delete the invoice?')
      await button('Cancel').click()
      await until(() => expect(openDialogs()).toBe(0))
      expect(focused()).toBe('Open')
    })

    test('data-autofocus chooses another start', async () => {
      show<State>(
        ({ open }) => [el(kind, { open, title: 'Rename' }, el('input', { id: 'first' }), el('input', { id: 'second', 'data-autofocus': '' }))],
        { open: true },
      )
      await until(() => expect(focused()).toBe('second'))
    })

    test('Escape, the backdrop and the close button ask with their reason', async () => {
      const reasons: string[] = []
      const { set } = show(scene({}, (reason) => reasons.push(reason)), { open: false })
      const ways = [
        () => press('{Escape}'),
        () => userEvent.click(find('dialog'), { position: kind === 'Modal' ? { x: -20, y: -20 } : { x: -50, y: 50 }, force: true }),
        () => button('Close').click(),
      ]
      for (const [index, close] of ways.entries()) {
        set({ open: true })
        await until(() => expect(openDialogs()).toBe(1))
        await Promise.all(document.getAnimations().map(({ finished }) => finished))
        await close()
        await until(() => expect(reasons.length).toBe(index + 1))
        await until(() => expect(openDialogs()).toBe(0))
      }
      expect(reasons).toEqual(['escape', 'backdrop', 'button'])
    })

    test('dismissible: false leaves only the own buttons', async () => {
      const onClose = vi.fn()
      show(scene({ dismissible: false }, onClose), { open: true })
      await until(() => expect(openDialogs()).toBe(1))
      await painted()
      for (let i = 0; i < 3; i++) await press('{Escape}')
      for (const type of ['pointerdown', 'pointerup', 'click']) mouse(type, find('dialog'))
      await painted()
      expect(onClose).not.toHaveBeenCalled()
      expect(openDialogs()).toBe(1)
      expect(document.querySelector('.kl-close')).toBeNull()
    })
  })
}

test('a parent that says no is respected, also when the browser closes without asking', async () => {
  const asked = vi.fn()
  show<State>(({ open }) => [el('Modal', { open, title: 'Unsaved changes', onClose: asked }, 'Text')], { open: true })
  await until(() => expect(openDialogs()).toBe(1))
  for (let i = 1; i <= 4; i++) {
    await press('{Escape}')
    await until(() => expect(asked).toHaveBeenCalledTimes(i))
    await painted()
    expect(openDialogs()).toBe(1)
    expect(find('dialog').matches(':modal')).toBe(true)
  }
  // What Chrome does by itself when Escape is pressed again without a click in between. Test drivers
  // count as clicks, so it is not certain that the keys above got that far.
  find<HTMLDialogElement>('dialog').close()
  await until(() => expect(asked).toHaveBeenCalledTimes(5))
  expect(find('dialog').matches(':modal')).toBe(true)
})

test('marking text and letting go outside does not close', async () => {
  const onClose = vi.fn()
  show<State>(({ open }) => [el('Modal', { open, title: 'Edit', onClose }, el('input', { id: 'field' }))], { open: true })
  await until(() => expect(openDialogs()).toBe(1))
  const dialog = find('dialog')
  mouse('pointerdown', find('#field'))
  mouse('pointerup', dialog)
  mouse('click', dialog) // browsers send the click to the closest common parent
  mouse('pointerdown', dialog)
  mouse('pointerup', find('#field'))
  mouse('click', dialog)
  expect(onClose).not.toHaveBeenCalled()
  for (const type of ['pointerdown', 'pointerup', 'click']) mouse(type, dialog)
  expect(onClose).toHaveBeenCalledWith('backdrop')
})

test('cancelling a file chooser inside does not close the dialog', async () => {
  const onClose = vi.fn()
  show<State>(({ open }) => [el('Modal', { open, title: 'Upload', onClose }, el('input', { type: 'file', id: 'file' }))], { open: true })
  await until(() => expect(openDialogs()).toBe(1))
  find('#file').dispatchEvent(new Event('cancel', { bubbles: true }))
  expect(onClose).not.toHaveBeenCalled()
})

test('of two dialogs Escape closes the upper one, and the focus goes back step by step', async () => {
  show<State>(
    ({ open, inner }, set) => [
      el('Button', { onClick: () => set({ open: true }) }, 'Open'),
      el(
        'Modal',
        { open, title: 'Outer', onClose: () => set({ open: false }) },
        el('Button', { onClick: () => set({ inner: true }) }, 'Delete'),
        el('Modal', { open: inner ?? false, title: 'Inner', onClose: () => set({ inner: false }) }, 'Sure?'),
      ),
    ],
    { open: false },
  )
  await button('Open').click()
  await button('Delete').click()
  await until(() => expect(openDialogs()).toBe(2))
  await press('{Escape}')
  await until(() => expect(openDialogs()).toBe(1))
  expect(focused()).toBe('Delete')
  await press('{Escape}')
  await until(() => expect(openDialogs()).toBe(0))
  expect(focused()).toBe('Open')
})

test('removing an open dialog from the page gives focus and scrolling back', async () => {
  const { set } = show<State>(
    ({ open, mounted }, set) => [
      el('Button', { onClick: () => set({ open: true }) }, 'Open'),
      ...(mounted ? [el('Modal', { open, title: 'Goes away', onClose: () => {} }, 'Text')] : []),
    ],
    { open: false, mounted: true },
  )
  await button('Open').click()
  await until(() => expect(openDialogs()).toBe(1))
  expect(getComputedStyle(document.documentElement).overflowY).toBe('hidden')
  set({ mounted: false })
  await until(() => expect(document.querySelector('dialog')).toBeNull())
  expect(focused()).toBe('Open')
  expect(getComputedStyle(document.documentElement).overflowY).not.toBe('hidden')
})

test('the content starts fresh every time', async () => {
  const { set } = show<State>(({ open }) => [el('Modal', { open, title: 'Form', onClose: () => {} }, el('textarea', { id: 'text' }))], { open: true })
  await userEvent.fill(find('#text'), 'half a sentence')
  set({ open: false })
  await until(() => expect(document.querySelector('#text')).toBeNull())
  set({ open: true })
  await until(() => expect(find<HTMLTextAreaElement>('#text').value).toBe(''))
})

test('dismissible and the handler may change while the dialog is open', async () => {
  const asked: string[] = []
  const { set } = show<State & { busy: boolean }>(
    ({ open, busy }) => [el('Modal', { open, title: 'Delete?', dismissible: !busy, onClose: () => asked.push(busy ? 'busy' : 'idle') }, 'Text')],
    { open: true, busy: true },
  )
  await until(() => expect(openDialogs()).toBe(1))
  await press('{Escape}')
  await painted()
  expect(asked).toEqual([])
  set({ busy: false })
  await expect.element(button('Close')).toBeVisible()
  await press('{Escape}')
  await until(() => expect(asked).toEqual(['idle']))
})
