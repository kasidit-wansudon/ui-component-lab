import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { find, focused, painted, press, show, until } from './page'
import { el, type Scene } from './scene'

const items = [
  { id: 'a b', label: 'Overview' }, // an id with a space must not end up in aria-controls
  { id: 'log', label: 'Log', disabled: true },
  { id: 'files', label: 'Files' },
  { id: 'people', label: 'People' },
]
const contents = { 'a b': [el('input', { id: 'note' })], files: ['No files'], people: ['Nobody'] }
const tab = (name: string) => page.getByRole('tab', { name })
const visiblePanel = () => document.querySelectorAll<HTMLElement>('[role=tabpanel]:not([hidden])')

test('every tab and its panel point at each other', () => {
  show(() => [el('Tabs', { label: 'Project', items, ...contents })])
  for (const button of document.querySelectorAll('[role=tab]')) {
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!
    expect(panel.getAttribute('aria-labelledby')).toBe(button.id)
  }
  expect(find('[role=tablist]').getAttribute('aria-label')).toBe('Project')
})

test('arrow keys select, skip disabled tabs and go round', async () => {
  const onChange = vi.fn()
  show<{ value: string }>(
    ({ value }, set) => [
      el('Tabs', { label: 'Project', items, value, onChange: (id: string) => (onChange(id), set({ value: id })), ...contents }),
    ],
    { value: 'a b' },
  )
  await tab('Overview').click()
  for (const key of ['{ArrowRight}', '{ArrowRight}', '{ArrowRight}', '{ArrowLeft}', '{Home}', '{End}']) await press(key)
  expect(onChange.mock.calls.flat()).toEqual(['files', 'people', 'a b', 'people', 'a b', 'people'])
  expect(focused()).toBe('People')
  await until(() => expect(visiblePanel()[0]!.textContent).toBe('Nobody'))
  expect(document.querySelectorAll('[role=tab][tabindex="0"]').length).toBe(1)
})

test('in right-to-left text the arrows follow the eye', async () => {
  document.documentElement.dir = 'rtl'
  show(() => [el('Tabs', { label: 'Project', items, ...contents })])
  await tab('Overview').click()
  await press('{ArrowLeft}')
  expect(focused()).toBe('Files')
  await press('{ArrowRight}')
  expect(focused()).toBe('Overview')
})

test('without a value the component remembers the tab, and what was typed in it', async () => {
  show(() => [el('Tabs', { label: 'Project', items, defaultValue: 'files', ...contents })])
  await expect.element(tab('Files')).toHaveAttribute('aria-selected', 'true')
  await tab('Overview').click()
  await userEvent.fill(find('#note'), 'half a sentence')
  await tab('People').click()
  await tab('Overview').click()
  expect(visiblePanel().length).toBe(1)
  expect(find<HTMLInputElement>('#note').value).toBe('half a sentence')
})

test('a missing or disabled value falls back to the first usable tab', async () => {
  const scene: Scene<{ value: string; items: typeof items }> = ({ value, items }) => [
    el('Tabs', { label: 'Project', items, value, onChange: () => {}, ...contents }),
  ]
  const { set } = show(scene, { value: 'log', items })
  await expect.element(tab('Overview')).toHaveAttribute('aria-selected', 'true')
  set({ value: 'people' })
  await expect.element(tab('People')).toHaveAttribute('aria-selected', 'true')
  set({ items: items.slice(0, 3) })
  await expect.element(tab('Overview')).toHaveAttribute('aria-selected', 'true')
})

test('the line stays under the selected tab, also when the tabs change their size', async () => {
  show(() => [el('Tabs', { label: 'Project', items, defaultValue: 'files', ...contents })])
  const list = find('[role=tablist]')
  const line = () => [list.style.getPropertyValue('--kl-x'), list.style.getPropertyValue('--kl-width')]
  const files = tab('Files').element() as HTMLElement
  const expected = () => [`${files.offsetLeft}px`, `${files.offsetWidth}px`]
  await painted() // the observer always reports once at the start
  expect(line()).toEqual(expected())
  const before = line()
  await tab('People').click()
  const people = tab('People').element() as HTMLElement
  expect(line()).toEqual([`${people.offsetLeft}px`, `${people.offsetWidth}px`])
  await tab('Files').click()
  expect(line()).toEqual(before)
  ;(tab('Overview').element() as HTMLElement).style.width = '300px'
  await painted()
  expect(line()).not.toEqual(before)
  expect(line()).toEqual(expected())
})

test('the line also follows the size of tabs that were added later', async () => {
  const { set } = show<{ items: typeof items }>(
    ({ items }) => [el('Tabs', { label: 'Project', items, value: 'people', onChange: () => {}, ...contents })],
    { items: items.filter(({ id }) => id === 'people') },
  )
  set({ items })
  await painted()
  ;(tab('Files').element() as HTMLElement).style.width = '300px'
  await painted()
  const people = tab('People').element() as HTMLElement
  const list = find('[role=tablist]')
  expect(list.style.getPropertyValue('--kl-x')).toBe(`${people.offsetLeft}px`)

  const write = vi.spyOn(list.style, 'setProperty')
  for (let i = 0; i < 5; i++) await painted()
  expect(write).not.toHaveBeenCalled() // measuring must come to rest
})
