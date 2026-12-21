/** @import { ElementRef } from '../../types.js' */

import { useEventListener } from '../../composables/useEventListener.js'
import { useMouseDrag } from './useMouseDrag.js'

/**
 * Scrolls the canvas around the sheet: by dragging with the middle button, or with Space and the left
 * button. For a print it scrolls to the origin, and back afterwards.
 *
 * @param {object} options
 * @param {ElementRef} options.canvasRef - the scrolling element
 * @param {() => boolean} options.isOpen - whether the print view is open
 */
export function useCanvasPan({ canvasRef, isOpen }) {
  let spacePressed = false
  // The mouse and the scroll position when the drag began
  let panFrom = { x: 0, y: 0, left: 0, top: 0 }

  const { start } = useMouseDrag({
    onMove: (e) => {
      const canvas = canvasRef.value
      if (!canvas) return
      canvas.scrollLeft = panFrom.left - (e.clientX - panFrom.x)
      canvas.scrollTop = panFrom.top - (e.clientY - panFrom.y)
    },
  })

  /**
   * Starts to pan if the press asks for it, and tells whether it did.
   *
   * @param {MouseEvent} e
   */
  const startPan = (e) => {
    const asksForPan = e.button === 1 || (e.button === 0 && spacePressed)
    const canvas = canvasRef.value
    if (!asksForPan || !canvas) return false
    e.preventDefault() // no autoscroll (middle button), no text selection
    panFrom = { x: e.clientX, y: e.clientY, left: canvas.scrollLeft, top: canvas.scrollTop }
    start()
    return true
  }

  // Space pans only in the open print view, and only while nothing else has
  // the focus (the page itself or the canvas): a focused button, checkbox or
  // field keeps its Space
  useEventListener(window, 'keydown', (e) => {
    if (e.code !== 'Space' || !isOpen()) return
    const target = /** @type {Node | null} */ (e.target)
    const onCanvas =
      target === document.body ||
      target === document.documentElement ||
      canvasRef.value?.contains(target)
    if (!onCanvas) return
    e.preventDefault()
    spacePressed = true
  })
  useEventListener(window, 'keyup', (e) => {
    if (e.code === 'Space') spacePressed = false
  })
  // Switching to another window swallows the keyup
  useEventListener(window, 'blur', () => {
    spacePressed = false
  })

  // Printing needs the sheet scrolled to the origin; restore the view afterwards
  /** @type {{ left: number, top: number } | null} */
  let scrollBeforePrint = null
  useEventListener(window, 'beforeprint', () => {
    const canvas = canvasRef.value
    if (!canvas) return
    scrollBeforePrint = { left: canvas.scrollLeft, top: canvas.scrollTop }
    canvas.scrollTop = 0
    canvas.scrollLeft = 0
  })
  useEventListener(window, 'afterprint', () => {
    const canvas = canvasRef.value
    if (!canvas || !scrollBeforePrint) return
    canvas.scrollLeft = scrollBeforePrint.left
    canvas.scrollTop = scrollBeforePrint.top
    scrollBeforePrint = null
  })

  return { startPan }
}
