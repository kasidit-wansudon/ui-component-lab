import { useEffect, useLayoutEffect } from 'react'

/**
 * A layout effect, because its cleanup runs while the elements are still in the document. React 18
 * prints a warning for it on the server, where neither of the two runs.
 */
export const useDomEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect
