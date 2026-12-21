import { ref } from 'vue'
import { parseMovePayload } from '../../utils/printGrid.js'

/**
 * Drag and drop of labels between the places of the sheet. Dragging a selected label takes the whole
 * selection with it.
 *
 * @param {object} options
 * @param {() => (string | null)[]} options.places - what is on each place, null for a free one
 * @param {() => number} options.cols - places per row
 * @param {import('vue').ShallowRef<Set<number>>} options.selectedPlaces
 * @param {(moved: object[], targetIndex: number) => void} options.onMove - takes what moveLabels() of
 *   utils/printGrid.js takes
 */
export function usePlaceDrag({ places, cols, selectedPlaces, onMove }) {
  // The place under the dragged labels
  const dragTarget = ref(null)

  /** For the dragstart of the label on place `index`; the id of its entry is not needed. */
  const startDrag = (e, _id, index) => {
    if (!selectedPlaces.value.has(index)) selectedPlaces.value = new Set([index])

    const columnOf = (i) => i % cols()
    const rowOf = (i) => Math.floor(i / cols())
    const moved = [...selectedPlaces.value].map((i) => ({
      id: places()[i],
      sourceIdx: i,
      dc: columnOf(i) - columnOf(index),
      dr: rowOf(i) - rowOf(index),
    }))
    e.dataTransfer.setData('application/json', JSON.stringify(moved))
  }

  const drop = (e, targetIndex) => {
    dragTarget.value = null
    const moved = parseMovePayload(e.dataTransfer.getData('application/json'), places())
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
