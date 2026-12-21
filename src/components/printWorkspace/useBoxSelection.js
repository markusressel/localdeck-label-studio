import { shallowRef } from 'vue'
import { useEventListener } from '../../composables/useEventListener.js'
import { useMouseDrag } from './useMouseDrag.js'

const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

/**
 * The selected places of the sheet, and the box that selects them with the mouse.
 *
 * @param {object} options
 * @param {import('vue').Ref<HTMLElement>} options.sheetRef
 * @param {() => (string | null)[]} options.places - what is on each place, null for a free one
 * @param {() => number} options.zoom - the scale the sheet is shown at
 */
export function useBoxSelection({ sheetRef, places, zoom }) {
  /** @type {import('vue').ShallowRef<Set<number>>} */
  const selectedPlaces = shallowRef(new Set())
  // The box in unscaled sheet coordinates, null while none is drawn
  const selectionBox = shallowRef(null)

  // Set when a box begins: where, what was selected, and the places with a label. Those are
  // measured once, as the sheet doesn't change during a selection, and from the rendered places,
  // so padding and print offset can't drift from the box
  let boxStart = { x: 0, y: 0 }
  let selectionBefore = new Set()
  let labelRects = []

  const mouseOnSheet = (e) => {
    const sheet = sheetRef.value.getBoundingClientRect()
    return { x: (e.clientX - sheet.left) / zoom(), y: (e.clientY - sheet.top) / zoom() }
  }

  const measureLabels = () => {
    const sheet = sheetRef.value.getBoundingClientRect()
    const scale = zoom()
    const placeElements = [...sheetRef.value.querySelectorAll('.print-grid-slot')]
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
      const { x, y } = mouseOnSheet(e)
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

  /** Begins a box at the mouse. Shift adds the labels in it to those already selected. */
  const startBox = (e) => {
    e.preventDefault() // prevent native drag and text selection
    boxStart = mouseOnSheet(e)
    labelRects = measureLabels()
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
