/**
 * The tests describe a page in this neutral form. `react.ts` and `vue.ts` turn it into real components
 * with the public API of each package, so every test runs against both without knowing which one it has.
 */
export interface Element {
  is: string
  props: Record<string, unknown>
  children: Child[]
  slots: Record<string, Child[]>
}
export type Child = Element | string

/** `el('Modal', { open, onClose, footer: [el('Button', {}, 'OK')] }, 'Text')`. Arrays are slots. */
export function el(is: string, props: Record<string, unknown> = {}, ...children: Child[]): Element {
  const slots: Record<string, Child[]> = {}
  const plain: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(props)) {
    if (Array.isArray(value) && name !== 'items') slots[name] = value
    else plain[name] = value
  }
  return { is, props: plain, children, slots }
}

export type Scene<State> = (state: State, set: (change: Partial<State>) => void) => Child[]

export interface Mounted<State> {
  root: HTMLElement
  set: (change: Partial<State>) => void
  unmount: () => void
}

export interface Framework {
  name: string
  /** Names of the exported components. */
  components: string[]
  mount: <State extends object>(scene: Scene<State>, initial: State, root: HTMLElement, hydrate?: boolean) => Mounted<State>
  toHtml: <State extends object>(scene: Scene<State>, initial: State) => Promise<string>
}
