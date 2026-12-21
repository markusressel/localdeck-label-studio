/** @import { ElementRef, PrintPlaces } from '../../types.js' */

import { shallowRef } from 'vue'
import { useEventListener } from '../../composables/useEventListener.js'
import { useMouseDrag } from './useMouseDrag.js'

/** @typedef {{ x: number, y: number, w: number, h: number }} Box - in unscaled sheet coordinates */

const overlaps = (/** @type {Box} */ a, /** @type {Box} */ b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

/**
 * The selected places of the sheet, and the box that selects them with the mouse.
 *
 * @param {object} options
 * @param {ElementRef} options.sheetRef
 * @param {() => PrintPlaces} options.places - what is on each place, null for a free one
 * @param {() => number} options.zoom - the scale the sheet is shown at
 */
export function useBoxSelection({ sheetRef, places, zoom }) {
  /** @type {import('vue').ShallowRef<Set<number>>} */
  const selectedPlaces = shallowRef(new Set())
  /**
   * Null while no box is drawn.
   *
   * @type {import('vue').ShallowRef<Box | null>}
   */
  const selectionBox = shallowRef(null)

  // Set when a box begins: where, what was selected, and the places with a label. Those are
  // measured once, as the sheet doesn't change during a selection, and from the rendered places,
  // so padding and print offset can't drift from the box
  let boxStart = { x: 0, y: 0 }
  /** @type {Set<number>} */
  let selectionBefore = new Set()
  /** @type {(Box & { index: number })[]} */
  let labelRects = []

  /**
   * @param {MouseEvent} e
   * @param {HTMLElement} sheetElement
   */
  const mouseOnSheet = (e, sheetElement) => {
    const sheet = sheetElement.getBoundingClientRect()
    return { x: (e.clientX - sheet.left) / zoom(), y: (e.clientY - sheet.top) / zoom() }
  }

  const measureLabels = (/** @type {HTMLElement} */ sheetElement) => {
    const sheet = sheetElement.getBoundingClientRect()
    const scale = zoom()
    const placeElements = [...sheetElement.querySelectorAll('.print-grid-slot')]
    return placeElements.flatMap((element, index) => {
      if (!places()[index]) return []
      const rect = element.getBoundingClientRect()
      return {
        index,
        x: (rect.left - sheet.left) / scale,
        y: (rect.top - sheet.top) / scale,
        w: rect.width / scale,
        h: rect.height / scale,
      }
    })
  }

  const { start } = useMouseDrag({
    onMove: (e) => {
      if (!sheetRef.value) return
      const { x, y } = mouseOnSheet(e, sheetRef.value)
      const box = {
        x: Math.min(boxStart.x, x),
        y: Math.min(boxStart.y, y),
        w: Math.abs(boxStart.x - x),
        h: Math.abs(boxStart.y - y),
      }
      const inBox = labelRects.filter((rect) => overlaps(box, rect)).map((rect) => rect.index)
      selectionBox.value = box
      selectedPlaces.value = new Set([...selectionBefore, ...inBox])
    },
    onEnd: () => {
      selectionBox.value = null
      labelRects = []
    },
  })

  /**
   * Begins a box at the mouse. Shift adds the labels in it to those already selected.
   *
   * @param {MouseEvent} e
   */
  const startBox = (e) => {
    if (!sheetRef.value) return
    e.preventDefault() // prevent native drag and text selection
    boxStart = mouseOnSheet(e, sheetRef.value)
    labelRects = measureLabels(sheetRef.value)
    selectionBox.value = { ...boxStart, w: 0, h: 0 }
    selectionBefore = e.shiftKey ? selectedPlaces.value : new Set()
    selectedPlaces.value = selectionBefore
    start()
  }

  // The highlight of the selection must not end up on paper
  useEventListener(window, 'beforeprint', () => {
    selectedPlaces.value = new Set()
  })

  return { selectedPlaces, selectionBox, startBox }
}
