import { autoUpdate, computePosition, flip, offset, shift, size, type Placement } from '@floating-ui/dom'

const EDGE = 8

/** Keeps a popover next to its anchor until the returned function is called. */
export function float(anchor: Element, popover: HTMLElement, placement: Placement): () => void {
  const place = async () => {
    const { x, y } = await computePosition(anchor, popover, {
      placement,
      strategy: 'fixed',
      middleware: [
        offset(6),
        flip({ padding: EDGE }),
        shift({ padding: EDGE }),
        size({
          padding: EDGE,
          apply: ({ availableHeight }) => popover.style.setProperty('--kl-room', `${Math.floor(availableHeight)}px`),
        }),
      ],
    })
    Object.assign(popover.style, { left: `${x}px`, top: `${y}px` })
  }
  return autoUpdate(anchor, popover, () => void place())
}
