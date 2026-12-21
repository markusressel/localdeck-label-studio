/** @import { ElementRef } from '../types.js' */

import { onMounted, onUnmounted } from 'vue'

/**
 * Calls `measure` when the component is mounted and whenever one of the elements changes its size.
 *
 * @param {ElementRef[]} elementRefs - template refs of elements that are always there
 * @param {() => void} measure
 */
export function useResizeObserver(elementRefs, measure) {
  /** @type {ResizeObserver | null} */
  let observer = null
  onMounted(() => {
    measure()
    const newObserver = new ResizeObserver(measure)
    elementRefs.forEach(({ value }) => value && newObserver.observe(value))
    observer = newObserver
  })
  onUnmounted(() => observer?.disconnect())
}
