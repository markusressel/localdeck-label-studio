import { onMounted, onUnmounted } from 'vue'

/**
 * Listens for `event` on `target` (the window, the document) while the component is mounted.
 *
 * @param {EventTarget} target
 * @param {string} event
 * @param {(e: any) => void} listener
 */
export function useEventListener(target, event, listener) {
  onMounted(() => target.addEventListener(event, listener))
  onUnmounted(() => target.removeEventListener(event, listener))
}
