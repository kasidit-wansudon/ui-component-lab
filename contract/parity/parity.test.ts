import axe from 'axe-core'
import { afterEach, describe, expect, test, vi } from 'vitest'
import '../../shared/public/style.css'
import react from '../react'
import { el, type Child } from '../scene'
import vue from '../vue'

const menu = [
  { id: 'edit', label: 'Edit' },
  { id: 'archive', label: 'Archive', disabled: true },
  { id: 'delete', label: 'Delete', danger: true },
]
const tabs = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two', disabled: true },
]
const footer = [el('Button', {}, 'OK')]

const samples: Record<string, Child[]> = {
  buttons: [
    ...['primary', 'secondary', 'ghost', 'danger', 'link'].map((variant) => el('Button', { variant }, variant)),
    ...['xs', 'sm', 'md', 'lg'].map((size) => el('Button', { size }, size)),
    el('Button', { loading: true, full: true, icon: [el('i', {}, '+')] }, 'Saving'),
    el('Button', { disabled: true, icon: [el('i', {}, '+')], iconRight: [el('i', {}, '>')], type: 'submit' }, 'Next'),
  ],
  badges: ['success', 'warning', 'error', 'info', 'neutral'].map((variant) => el('Badge', { variant }, variant)),
  'closed modal': [el('Modal', { open: false, title: 'Closed' }, 'Text')],
  modal: [el('Modal', { open: true, title: 'Open', id: 'mine', footer }, 'Text')],
  'modal that insists': [el('Modal', { open: true, title: 'Terms', dismissible: false, footer }, 'Text')],
  drawer: [el('Drawer', { open: true, title: 'Filter', side: 'left', closeLabel: 'Shut' }, 'Text')],
  dropdown: [el('Dropdown', { label: 'Actions', items: menu, size: 'sm' })],
  tabs: [el('Tabs', { label: 'Project', items: tabs, defaultValue: 'one', one: ['First'], two: ['Second'] })],
  tooltip: [el('Tooltip', { text: 'Saves the file' }, el('Button', {}, 'Save'))],
}

/** Same elements, attributes and texts. Generated ids are numbered, comments and attribute order ignored. */
function outline(root: Element): string {
  const ids = new Map<string, string>()
  const idOf = (text: string) =>
    text.replace(/\S+/g, (id) => {
      if (!document.getElementById(id) || id === 'mine') return id
      if (!ids.has(id)) ids.set(id, `id${ids.size}`)
      return ids.get(id)!
    })
  const lines: string[] = []
  const visit = (node: Node, depth: string) => {
    if (node instanceof Text) lines.push(depth + node.data.trim())
    if (!(node instanceof Element)) return
    const attributes = [...node.attributes]
      .map(({ name, value }) => `${name}="${/^(id|aria-(labelledby|describedby|controls))$/.test(name) ? idOf(value) : value}"`)
      .sort()
    lines.push(`${depth}<${[node.localName, ...attributes].join(' ')}>`)
    node.childNodes.forEach((child) => visit(child, `${depth}  `))
  }
  root.childNodes.forEach((child) => visit(child, ''))
  return lines.filter((line) => line.trim()).join('\n')
}

const cleanup: (() => void)[] = []
afterEach(() => cleanup.splice(0).forEach((run) => run()))

function container(html = '') {
  const root = document.body.appendChild(document.createElement('div'))
  root.innerHTML = html
  cleanup.push(() => root.remove())
  return root
}
const settled = () => new Promise((done) => setTimeout(done, 250))

test('both packages export the same components', () => {
  expect(vue.components.toSorted()).toEqual(react.components.toSorted())
})

describe.each(Object.entries(samples))('%s', (_, children) => {
  test('React and Vue make the same elements', async () => {
    const outlines = []
    for (const framework of [react, vue]) {
      const { root, unmount } = framework.mount(() => children, {}, container())
      await settled()
      outlines.push(outline(root))
      unmount()
    }
    expect(outlines[1]).toBe(outlines[0])
  })

  for (const framework of [react, vue]) {
    test(`${framework.name}: HTML from the server is taken over without a complaint`, async () => {
      const root = container(await framework.toHtml(() => children, {}))
      const complaints = [vi.spyOn(console, 'error'), vi.spyOn(console, 'warn')]
      const element = root.querySelector('main')!.firstElementChild
      const { unmount } = framework.mount(() => children, {}, root, true)
      await settled()
      expect(complaints.flatMap(({ mock }) => mock.calls)).toEqual([])
      expect(root.querySelector('main')!.firstElementChild).toBe(element)
      unmount()
      vi.restoreAllMocks()
    })

    test(`${framework.name}: axe finds nothing`, async () => {
      const { root, unmount } = framework.mount(() => children, {}, container())
      for (const popover of root.querySelectorAll<HTMLElement>('[popover]')) popover.showPopover()
      await settled()
      const { violations } = await axe.run(root)
      expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([])
      unmount()
    })
  }
})
