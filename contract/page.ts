import framework from '#framework'
import { afterEach, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import '../shared/public/style.css'
import type { Mounted, Scene } from './scene'

let open: { mounted: Mounted<object>; root: HTMLElement } | undefined

export function show<State extends object>(scene: Scene<State>, initial = {} as State): Mounted<State> {
  const root = document.body.appendChild(document.createElement('div'))
  const mounted = framework.mount(scene, initial, root)
  open = { mounted: mounted as unknown as Mounted<object>, root }
  return mounted
}

afterEach(async () => {
  open?.mounted.unmount()
  open?.root.remove()
  open = undefined
  document.documentElement.removeAttribute('dir')
  await userEvent.unhover(document.body).catch(() => {})
})

export const button = (name: string) => page.getByRole('button', { name, exact: true })
export const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!
export const focused = () => document.activeElement!.textContent || document.activeElement!.id
export const press = (keys: string) => userEvent.keyboard(keys)
/** Two frames: effects have run and the page is painted. */
export const painted = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
export const until = vi.waitFor
