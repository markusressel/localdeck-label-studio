import { onBeforeUnmount } from 'vue'

/**
 * Follows the mouse on the whole window from start() until a button is released, so a drag goes on
 * outside the element it began on and ends wherever the button is released. Unmounting ends it too.
 *
 * @param {object} options
 * @param {(e: MouseEvent) => void} options.onMove
 * @param {() => void} [options.onEnd] - called on the release
 */
export function useMouseDrag({ onMove, onEnd }) {
  const stop = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', end)
  }
  const end = () => {
    stop()
    onEnd?.()
  }
  const start = () => {
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', end)
  }

  onBeforeUnmount(stop)

  return { start }
}
