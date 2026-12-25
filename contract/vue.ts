import { renderToString } from '@vue/server-renderer'
import { createSSRApp, createApp, h, shallowRef, type Component, type VNodeChild } from 'vue'
import * as kit from '../packages/ui-vue/src/index'
import type { Child, Framework, Scene } from './scene'

const isComponent = (name: string): name is keyof typeof kit => name in kit

function render(child: Child): VNodeChild {
  if (typeof child === 'string') return child
  const { is, slots, children } = child
  const props: Record<string, unknown> = { ...child.props }
  if (!isComponent(is)) return h(is, props, children.map(render))
  if (is === 'Tabs') {
    const { value, defaultValue, onChange, ...rest } = props
    const start = value ?? defaultValue
    // With a listener the page owns the value (v-model), without one the component does.
    const model = onChange ? { modelValue: start, 'onUpdate:modelValue': onChange } : start ? { modelValue: start } : {}
    return h(kit.Tabs as Component, { ...rest, ...model }, many(slots))
  }
  // The page decides in onClose; v-model:open only has to exist for the page to stay in charge.
  if ('open' in props) props['onUpdate:open'] = () => {}
  return h(kit[is] as Component, props, many({ ...slots, ...(children.length ? { default: children } : {}) }))
}
const many = (slots: Record<string, Child[]>) =>
  Object.fromEntries(Object.entries(slots).map(([name, content]) => [name, () => content.map(render)]))

function page<State extends object>(scene: Scene<State>, initial: State) {
  const state = shallowRef(initial)
  const set = (change: Partial<State>) => void (state.value = { ...state.value, ...change })
  return { Page: { render: () => h('main', scene(state.value, set).map(render)) }, set }
}

const vue: Framework = {
  name: 'Vue',
  components: Object.keys(kit),
  mount(scene, initial, container, hydrate) {
    const { Page, set } = page(scene, initial)
    const app = hydrate ? createSSRApp(Page) : createApp(Page)
    app.mount(container)
    return { root: container, set, unmount: () => app.unmount() }
  },
  toHtml: (scene, initial) => renderToString(createSSRApp(page(scene, initial).Page)),
}
export default vue
