import { onMounted, onUnmounted } from 'vue'

/**
 * Listens for `event` on `target` while the component is mounted.
 *
 * @template {keyof WindowEventMap} K
 * @param {Window} target
 * @param {K} event
 * @param {(e: WindowEventMap[K]) => void} listener
 */
export function useEventListener(target, event, listener) {
  // TypeScript can't tell that the event of the name K is the one the listener takes
  const handler = /** @type {EventListener} */ (listener)
  onMounted(() => target.addEventListener(event, handler))
  onUnmounted(() => target.removeEventListener(event, handler))
}
