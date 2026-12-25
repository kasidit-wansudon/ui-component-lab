import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { button, find, focused, painted, press, show, until } from './page'
import { el, type Scene } from './scene'

const items = [
  { id: 'edit', label: 'Edit' },
  { id: 'duplicate', label: 'Duplicate' },
  { id: 'download', label: 'Download', disabled: true },
  { id: 'delete', label: 'Delete', danger: true },
]
const onSelect = vi.fn()
const scene: Scene<object> = () => [el('Dropdown', { label: 'Actions', items, onSelect }), el('Button', {}, 'Next')]
const isOpen = () => find('[role=menu]').matches(':popover-open')
const open = async (key = '{Enter}') => {
  find('button').focus()
  await press(key)
  await until(() => expect(isOpen()).toBe(true))
}

test('a click opens it, a second one closes it for good', async () => {
  show(scene)
  await button('Actions').click()
  expect(isOpen()).toBe(true)
  await expect.element(button('Actions')).toHaveAttribute('aria-expanded', 'true')
  await button('Actions').click()
  await painted()
  expect(isOpen()).toBe(false)
  await expect.element(button('Actions')).toHaveAttribute('aria-expanded', 'false')
})

test('a click somewhere else closes it', async () => {
  show(scene)
  await button('Actions').click()
  await userEvent.click(document.body, { position: { x: 600, y: 500 } })
  await until(() => expect(isOpen()).toBe(false))
  await expect.element(button('Actions')).toHaveAttribute('aria-expanded', 'false')
})

test('arrow keys, Home and End go round, over disabled items too', async () => {
  show(scene)
  await open('{ArrowDown}')
  const visited = [focused()]
  for (const key of ['{ArrowDown}', '{ArrowDown}', '{ArrowDown}', '{ArrowDown}', '{ArrowUp}', '{Home}', '{End}']) {
    await press(key)
    visited.push(focused())
  }
  expect(visited).toEqual(['Edit', 'Duplicate', 'Download', 'Delete', 'Edit', 'Delete', 'Edit', 'Delete'])
  await press('{Escape}')
  expect(isOpen()).toBe(false)
  expect(focused()).toBe('Actions')
  await open('{ArrowUp}')
  expect(focused()).toBe('Delete')
})

test('after a click no item is marked, and the arrows start at either end', async () => {
  show(scene)
  for (const [key, name] of [['{ArrowDown}', 'Edit'], ['{ArrowUp}', 'Delete']] as const) {
    await button('Actions').click()
    expect(document.activeElement).toBe(find('[role=menu]'))
    await press(key)
    expect(focused()).toBe(name)
    await press('{Escape}')
  }
})

test('typing jumps to a name', async () => {
  show(scene)
  await open()
  const now = vi.spyOn(Date, 'now')
  const type = async (key: string, at: number) => {
    now.mockReturnValue(at)
    await press(key)
    return focused()
  }
  expect(await type('d', 10_000)).toBe('Duplicate')
  expect(await type('d', 10_100)).toBe('Download') // the same letter again: the next one
  expect(await type('d', 20_000)).toBe('Delete')
  expect(await type('d', 30_000)).toBe('Duplicate')
  expect(await type('o', 30_100)).toBe('Download') // "do"
  expect(await type('x', 40_000)).toBe('Download')
  now.mockRestore()
})

test('a choice closes the menu and puts the focus back before it is reported', async () => {
  let at = ''
  onSelect.mockReset().mockImplementation(() => (at = focused()))
  show(scene)
  await open()
  await press('{End}{Enter}')
  expect(onSelect.mock.calls).toEqual([['delete']])
  expect(at).toBe('Actions')
  expect(isOpen()).toBe(false)
})

test('a disabled item does nothing and the menu stays', async () => {
  onSelect.mockReset()
  show(scene)
  await open()
  await press('{ArrowDown}{ArrowDown}{Enter}')
  await press(' ')
  expect(focused()).toBe('Download')
  expect(onSelect).not.toHaveBeenCalled()
  expect(isOpen()).toBe(true)
})

test('Tab leaves the menu to what comes after the button', async () => {
  show(scene)
  await open()
  await press('{Tab}')
  expect(isOpen()).toBe(false)
  expect(focused()).toBe('Next')
})

test('the newest handler and the newest items are used', async () => {
  const { set } = show<{ n: number; chosen: string }>(
    ({ n, chosen }, set) => [
      el('Dropdown', {
        label: 'Pick',
        items: [{ id: `item-${n}`, label: `Item ${n}` }],
        onSelect: (id: string) => set({ chosen: `${id} seen by ${n}` }),
      }),
      el('p', { id: 'chosen' }, chosen),
    ],
    { n: 1, chosen: '' },
  )
  await open()
  set({ n: 2 })
  await until(() => expect(find('[role=menuitem]').textContent).toBe('Item 2'))
  await press('{ArrowDown}{Enter}')
  await until(() => expect(find('#chosen').textContent).toBe('item-2 seen by 2'))
})

test('it opens where there is room and never leaves the window', async () => {
  const many = Array.from({ length: 60 }, (_, i) => ({ id: `${i}`, label: `A rather long name for item ${i}` }))
  for (const list of [items, many]) {
    const { unmount } = show(() => [el('div', { id: 'corner' }, el('Dropdown', { label: 'Menu', items: list }))])
    find('#corner').style.cssText = 'position: fixed; right: 4px; bottom: 4px'
    await open()
    await painted()
    const menu = find('[role=menu]').getBoundingClientRect()
    expect(menu.bottom).toBeLessThanOrEqual(find('button').getBoundingClientRect().top)
    expect(menu.top).toBeGreaterThanOrEqual(0)
    expect(menu.left).toBeGreaterThanOrEqual(0)
    expect(menu.right).toBeLessThanOrEqual(innerWidth)
    unmount()
  }
})

test('inside a dialog Escape closes the menu first, and a dialog opened from a menu returns to the button', async () => {
  show<{ outer: boolean; confirm: boolean }>(
    ({ outer, confirm }, set) => [
      el(
        'Modal',
        { open: outer, title: 'Invoice', onClose: () => set({ outer: false }) },
        el('Dropdown', { label: 'Actions', items, onSelect: () => set({ confirm: true }) }),
        el('Modal', { open: confirm, title: 'Sure?', onClose: () => set({ confirm: false }) }, 'Text'),
      ),
    ],
    { outer: true, confirm: false },
  )
  const dialogs = () => document.querySelectorAll('dialog[open]').length
  await until(() => expect(dialogs()).toBe(1))
  await button('Actions').click()
  const menu = find('[role=menu]').getBoundingClientRect()
  expect(document.elementFromPoint(menu.x + 20, menu.y + 20)!.closest('[role=menu]')).not.toBeNull()
  await press('{Escape}')
  expect(isOpen()).toBe(false)
  expect(dialogs()).toBe(1)

  await press('{Enter}')
  await until(() => expect(isOpen()).toBe(true))
  await press('{Enter}')
  await until(() => expect(dialogs()).toBe(2))
  await press('{Escape}')
  await until(() => expect(dialogs()).toBe(1))
  expect(focused()).toBe('Actions')
})

test('attributes go to the button, an id of your own as well', async () => {
  show(() => [el('Dropdown', { label: 'Actions', items, id: 'mine', 'data-test': 'x', full: true })])
  const trigger = find('#mine')
  expect(trigger.localName).toBe('button')
  expect(trigger.dataset).toMatchObject({ test: 'x', full: '' })
  expect(find('[role=menu]').getAttribute('aria-labelledby')).toBe('mine')
})

test('an arrow key on the button while the menu is open moves into it', async () => {
  show(scene)
  await button('Actions').click()
  find('button').focus()
  await press('{ArrowDown}')
  expect(focused()).toBe('Edit')
  await press('{Escape}')
  expect(isOpen()).toBe(false)
})

test('the focus comes back to the button even if the click did not put it there, as in Safari', async () => {
  show(scene)
  find('button').click()
  expect(isOpen()).toBe(true)
  await press('{Escape}')
  expect(focused()).toBe('Actions')
})
