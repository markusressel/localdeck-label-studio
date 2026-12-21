/** @import { ElementRef } from '../../types.js' */

import { ref } from 'vue'
import { useResizeObserver } from '../../composables/useResizeObserver.js'

/**
 * The height in px at which a panel shows all of its content: header, content with its margins, border.
 *
 * @param {object} elements
 * @param {ElementRef} elements.panelRef
 * @param {ElementRef} elements.headerRef
 * @param {ElementRef} elements.contentRef - the element inside the scrolling part
 */
export function useFitHeight({ panelRef, headerRef, contentRef }) {
  const fitHeight = ref(400)
  useResizeObserver([headerRef, contentRef], () => {
    const [panel, header, content] = [panelRef.value, headerRef.value, contentRef.value]
    if (!panel || !header || !content) return
    const { marginTop, marginBottom } = getComputedStyle(content)
    const border = panel.offsetHeight - panel.clientHeight
    fitHeight.value = Math.ceil(
      header.offsetHeight +
        content.offsetHeight +
        parseFloat(marginTop) +
        parseFloat(marginBottom) +
        border,
    )
  })
  return fitHeight
}
