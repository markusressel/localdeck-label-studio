/** @import { ElementRef } from '../types.js' */

import { computed, ref, toValue } from 'vue'
import { useResizeObserver } from './useResizeObserver.js'

/**
 * The height of a panel that the user can resize, above another panel in the same container.
 * It follows the container: a saved height that no longer fits is shown smaller, but stays saved.
 *
 * @param {object} options
 * @param {ElementRef} options.containerRef - the element that holds both panels
 * @param {import('vue').Ref<number | null>} options.height - the height the user chose in px, or null
 * @param {import('vue').MaybeRefOrGetter<number>} [options.defaultHeight] - used while `height` is null; `min` if not set
 * @param {number} options.min - the smallest height
 * @param {number} options.reserved - what is left of the container for all below the panel
 */
export function usePanelHeight({ containerRef, height, min, defaultHeight = min, reserved }) {
  const containerHeight = ref(window.innerHeight)
  useResizeObserver([containerRef], () => {
    if (containerRef.value) containerHeight.value = containerRef.value.clientHeight
  })

  const maxHeight = computed(() => Math.max(min, containerHeight.value - reserved))
  const clamp = (/** @type {number} */ h) => Math.max(min, Math.min(h, maxHeight.value))
  const shownHeight = computed(() => clamp(height.value ?? toValue(defaultHeight)))
  const resizeBy = (/** @type {number} */ delta) => {
    height.value = clamp(shownHeight.value + delta)
  }

  return { shownHeight, minHeight: min, maxHeight, resizeBy }
}
