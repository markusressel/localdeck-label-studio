/** @import { MovedLabel, PrintPlaces } from '../../types.js' */

import { ref } from 'vue'
import { parseMovePayload } from '../../utils/printGrid.js'

/**
 * Drag and drop of labels between the places of the sheet. Dragging a selected label takes the whole
 * selection with it.
 *
 * @param {object} options
 * @param {() => PrintPlaces} options.places - what is on each place, null for a free one
 * @param {() => number} options.cols - places per row
 * @param {import('vue').ShallowRef<Set<number>>} options.selectedPlaces
 * @param {(moved: MovedLabel[], targetIndex: number) => void} options.onMove - takes what moveLabels() of
 *   utils/printGrid.js takes
 */
export function usePlaceDrag({ places, cols, selectedPlaces, onMove }) {
  // The place under the dragged labels
  /** @type {import('vue').Ref<number | null>} */
  const dragTarget = ref(null)

  /**
   * For the dragstart of the label on place `index`; the id of its entry is not needed.
   *
   * @param {DragEvent} e
   * @param {string} _id
   * @param {number} index
   */
  const startDrag = (e, _id, index) => {
    if (!selectedPlaces.value.has(index)) selectedPlaces.value = new Set([index])

    const columnOf = (/** @type {number} */ i) => i % cols()
    const rowOf = (/** @type {number} */ i) => Math.floor(i / cols())
    const moved = [...selectedPlaces.value].map((i) => ({
      id: places()[i],
      sourceIdx: i,
      dc: columnOf(i) - columnOf(index),
      dr: rowOf(i) - rowOf(index),
    }))
    e.dataTransfer?.setData('application/json', JSON.stringify(moved))
  }

  /**
   * @param {DragEvent} e
   * @param {number} targetIndex
   */
  const drop = (e, targetIndex) => {
    dragTarget.value = null
    const moved = parseMovePayload(e.dataTransfer?.getData('application/json') ?? '', places())
    if (!moved) return
    onMove(moved, targetIndex)
    selectedPlaces.value = new Set()
  }

  // A drag that ends outside a place (or is cancelled) leaves no highlight
  const endDrag = () => {
    dragTarget.value = null
  }

  return { dragTarget, startDrag, drop, endDrag }
}
