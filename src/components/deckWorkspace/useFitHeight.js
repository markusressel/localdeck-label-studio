import { ref } from 'vue'
import { useResizeObserver } from '../../composables/useResizeObserver.js'

/**
 * The height in px at which a panel shows all of its content: header, content with its margins, border.
 *
 * @param {object} elements
 * @param {import('vue').Ref<HTMLElement>} elements.panelRef
 * @param {import('vue').Ref<HTMLElement>} elements.headerRef
 * @param {import('vue').Ref<HTMLElement>} elements.contentRef - the element inside the scrolling part
 */
export function useFitHeight({ panelRef, headerRef, contentRef }) {
  const fitHeight = ref(400)
  useResizeObserver([headerRef, contentRef], () => {
    const { marginTop, marginBottom } = getComputedStyle(contentRef.value)
    const border = panelRef.value.offsetHeight - panelRef.value.clientHeight
    fitHeight.value = Math.ceil(
      headerRef.value.offsetHeight +
        contentRef.value.offsetHeight +
        parseFloat(marginTop) +
        parseFloat(marginBottom) +
        border,
    )
  })
  return fitHeight
}
