import { createElement, StrictMode, useState, type ElementType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server.browser'
import * as kit from '../packages/ui-react/src/index'
import type { Child, Framework, Scene } from './scene'

const isComponent = (name: string): name is keyof typeof kit => name in kit

function render(child: Child, key?: number): ReactNode {
  if (typeof child === 'string') return child
  const { is, slots } = child
  const props: Record<string, unknown> = { ...child.props, key }
  if (is === 'Tabs') {
    props.items = (props.items as { id: string }[]).map((item) => ({ ...item, content: many(slots[item.id]) }))
  } else {
    for (const [name, content] of Object.entries(slots)) props[name] = many(content)
  }
  if (!isComponent(is) && 'value' in props) props.readOnly = true
  return createElement((isComponent(is) ? kit[is] : is) as ElementType, props, ...child.children.map((c) => render(c)))
}
const many = (children: Child[] = []) => children.map((child, index) => render(child, index))

function page<State extends object>(scene: Scene<State>, initial: State) {
  let set: (change: Partial<State>) => void = () => {}
  function Page() {
    const [state, setState] = useState(initial)
    set = (change) => setState((old) => ({ ...old, ...change }))
    return createElement('main', null, ...scene(state, set).map((child) => render(child)))
  }
  return { Page, set: (change: Partial<State>) => flushSync(() => set(change)) }
}

const react: Framework = {
  name: 'React',
  components: Object.keys(kit),
  mount(scene, initial, container, hydrate) {
    const { Page, set } = page(scene, initial)
    // Strict, because that starts, stops and starts every effect
    const strict = createElement(StrictMode, null, createElement(Page))
    const root = hydrate ? hydrateRoot(container, strict) : createRoot(container)
    if (!hydrate) flushSync(() => root.render(strict))
    return { root: container, set, unmount: () => flushSync(() => root.unmount()) }
  },
  toHtml: async (scene, initial) => renderToString(createElement(page(scene, initial).Page)),
}
export default react
