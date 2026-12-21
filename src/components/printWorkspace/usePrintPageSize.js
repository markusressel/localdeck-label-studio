import { onMounted, onUnmounted, toValue, watchEffect } from 'vue'
import { paperFormat } from '../../utils/printGrid.js'

/**
 * Asks the browser to print on the page size of a paper format while the component is mounted. With
 * a <style> in the head, as a template can't hold one; print.css sets the margins to zero.
 *
 * @param {import('vue').MaybeRefOrGetter<string>} format - a paper format of utils/printGrid.js
 */
export function usePrintPageSize(format) {
  const style = document.createElement('style')
  style.dataset.printPageSize = ''
  watchEffect(() => {
    style.textContent = `@page { size: ${paperFormat(toValue(format)).pageSize}; }`
  })
  onMounted(() => document.head.appendChild(style))
  onUnmounted(() => style.remove())
}
