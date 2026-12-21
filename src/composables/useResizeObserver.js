import { onMounted, onUnmounted } from 'vue'

/**
 * Calls `measure` when the component is mounted and whenever one of the elements changes its size.
 *
 * @param {import('vue').Ref<HTMLElement>[]} elementRefs - template refs of elements that are always there
 * @param {() => void} measure
 */
export function useResizeObserver(elementRefs, measure) {
  let observer = null
  onMounted(() => {
    measure()
    observer = new ResizeObserver(measure)
    elementRefs.forEach((elementRef) => observer.observe(elementRef.value))
  })
  onUnmounted(() => observer?.disconnect())
}
