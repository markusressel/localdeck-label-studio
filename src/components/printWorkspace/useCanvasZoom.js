/** @import { ElementRef } from '../../types.js' */

import { nextTick, watch } from 'vue'

const MM_TO_PX = 96 / 25.4
const MIN_ZOOM = 0.3
const MAX_ZOOM = 4
const ZOOM_STEP = 0.1
// px around the fitted sheet: container padding plus some breathing room
const FIT_MARGIN = 96

const clampZoom = (/** @type {number} */ zoom) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))

/**
 * The zoom of the sheet: the wheel zooms around the mouse, and opening the print view fits the sheet
 * into the canvas and centers it.
 *
 * @param {object} options
 * @param {import('vue').Ref<number>} options.zoom
 * @param {ElementRef} options.canvasRef - the scrolling element around the sheet
 * @param {ElementRef} options.sheetRef
 * @param {() => { w: number, h: number }} options.paper - the size of the sheet in mm
 * @param {() => boolean} options.isOpen - whether the print view is open
 */
export function useCanvasZoom({ zoom, canvasRef, sheetRef, paper, isOpen }) {
  // Zoom so the whole sheet fits the visible area
  const fitSheet = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    const { w, h } = paper()
    const fit = Math.min(
      (canvas.clientWidth - FIT_MARGIN) / (w * MM_TO_PX),
      (canvas.clientHeight - FIT_MARGIN) / (h * MM_TO_PX),
    )
    zoom.value = clampZoom(Math.round(fit * 100) / 100)
  }

  const centerSheet = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2
    canvas.scrollTop = (canvas.scrollHeight - canvas.clientHeight) / 2
  }

  watch(isOpen, async (open) => {
    if (!open) return
    await nextTick() // sidebars rendered, so the visible area has its final size
    fitSheet()
    await nextTick() // sheet re-rendered at the new zoom
    // Wait for the browser to lay out the new sizes before measuring scroll extents
    requestAnimationFrame(centerSheet)
  })

  const zoomWithWheel = (/** @type {WheelEvent} */ e) => {
    const oldZoom = zoom.value
    const newZoom = clampZoom(oldZoom + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP))
    if (newZoom === oldZoom || !sheetRef.value) return

    const sheet = sheetRef.value.getBoundingClientRect()
    const sheetX = (e.clientX - sheet.left) / oldZoom
    const sheetY = (e.clientY - sheet.top) / oldZoom

    zoom.value = newZoom
    nextTick(() => {
      // Keep the point of the sheet under the mouse fixed while zooming
      const canvas = canvasRef.value
      if (!canvas || !sheetRef.value) return
      const newSheet = sheetRef.value.getBoundingClientRect()
      canvas.scrollLeft += newSheet.left + sheetX * newZoom - e.clientX
      canvas.scrollTop += newSheet.top + sheetY * newZoom - e.clientY
    })
  }

  return { zoomWithWheel }
}
