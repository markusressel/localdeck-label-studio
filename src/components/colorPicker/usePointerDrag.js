import { onBeforeUnmount } from 'vue'

/**
 * Calls onMove(event) on the press of the main button (mouse, pen or touch) and on every move
 * until it is released. The document listeners go away on release and on unmount.
 *
 * @param {(e: PointerEvent) => void} onMove
 */
export function usePointerDrag(onMove) {
  const move = (/** @type {PointerEvent} */ e) => onMove(e)

  const stop = () => {
    document.removeEventListener('pointermove', move)
    document.removeEventListener('pointerup', stop)
    document.removeEventListener('pointercancel', stop)
  }

  const start = (/** @type {PointerEvent} */ e) => {
    if (e.button !== undefined && e.button !== 0) return
    e.preventDefault()
    stop()
    onMove(e)
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', stop)
    document.addEventListener('pointercancel', stop)
  }

  onBeforeUnmount(stop)

  return { start, stop }
}
