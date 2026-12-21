/** @import { Label } from '../../types.js' */

import { onBeforeUnmount, ref, toValue } from 'vue'

/** @typedef {'icon' | 'text'} LabelPart */

// Closer to the center than this many pixels, the content snaps to it
const SNAP_PX = 2
const snap = (/** @type {number} */ offset) => (Math.abs(offset) < SNAP_PX ? 0 : offset)

/**
 * Moves the text or the icon of a label with Ctrl (or Cmd) + drag.
 * The window listeners go away on release and on unmount.
 *
 * @param {object} options
 * @param {import('vue').MaybeRefOrGetter<Label>} options.label
 * @param {import('vue').MaybeRefOrGetter<number>} options.scale - how much larger than its offsets the label is drawn
 * @param {(changes: Partial<Label>) => void} options.onMove - gets the new offsets, as fields of the label
 */
export function useOffsetDrag({ label, scale, onMove }) {
  /** @type {import('vue').Ref<LabelPart | null>} */
  const draggedPart = ref(null)
  // Whether the dragged part is centered in this direction
  const snappedX = ref(false)
  const snappedY = ref(false)

  let start = { mouseX: 0, mouseY: 0, x: 0, y: 0 }

  const move = (/** @type {MouseEvent} */ e) => {
    // The offsets are in unscaled CSS pixels; the label is drawn `scale` times larger
    const x = snap(start.x + (e.clientX - start.mouseX) / toValue(scale))
    const y = snap(start.y + (e.clientY - start.mouseY) / toValue(scale))
    snappedX.value = x === 0
    snappedY.value = y === 0
    onMove({ [draggedPart.value + 'OffsetX']: x, [draggedPart.value + 'OffsetY']: y })
  }

  const stop = () => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', stop)
    draggedPart.value = null
    snappedX.value = false
    snappedY.value = false
  }

  /**
   * Call in the mousedown handler of the part.
   *
   * @param {MouseEvent} e
   * @param {LabelPart} part
   */
  const startDrag = (e, part) => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    // Only a positioning drag is kept from the print sheet, which pans and box-selects on mousedown
    e.stopPropagation()

    const x = toValue(label)[/** @type {const} */ (`${part}OffsetX`)] || 0
    const y = toValue(label)[/** @type {const} */ (`${part}OffsetY`)] || 0
    start = { mouseX: e.clientX, mouseY: e.clientY, x, y }
    draggedPart.value = part
    snappedX.value = x === 0
    snappedY.value = y === 0
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', stop)
  }

  onBeforeUnmount(stop)

  return { draggedPart, snappedX, snappedY, startDrag }
}
