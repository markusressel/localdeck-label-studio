/** @import { Deck, DeckKey, Label } from '../../types.js' */

import { computed, ref, watch } from 'vue'
import { useEventListener } from '../../composables/useEventListener.js'

// Delete and Backspace belong to a focused control (a field, button, switch, list...), not to the deck
const INTERACTIVE =
  'input, textarea, select, button, a[href], [contenteditable], [tabindex], [role="dialog"]'

/** @param {EventTarget | null} target */
const isInControl = (target) =>
  target instanceof Element &&
  (('isContentEditable' in target && !!target.isContentEditable) || !!target.closest(INTERACTIVE))

/**
 * What is selected on the deck and in the label library, and Delete or Backspace, which empty the selected key.
 * The selected label is shared with the editor (`selectedId`); the key it was clicked on matters only here.
 *
 * @param {object} options
 * @param {import('vue').Ref<string | null>} options.selectedId - the id of the selected label
 * @param {import('vue').Ref<string>} options.activeDeckId
 * @param {import('vue').Ref<Deck>} options.activeDeck
 * @param {import('vue').Ref<number>} options.keyCount - the number of visible keys of the deck
 * @param {() => boolean} options.canClear - whether Delete may empty a key now
 * @param {(slot: number) => void} options.clearSlot
 * @param {(slot: number) => void} options.addLabel - puts a new label on an empty key and selects it
 */
export function useKeySelection({
  selectedId,
  activeDeckId,
  activeDeck,
  keyCount,
  canClear,
  clearSlot,
  addLabel,
}) {
  // The key the user clicked, so Delete empties that key and not another one with
  // the same label. Null when the label was selected in the library.
  /** @type {import('vue').Ref<number | null>} */
  const clickedSlot = ref(null)
  const selectedSlot = computed(() => {
    const slot = clickedSlot.value
    if (slot === null || slot >= keyCount.value) return null
    return activeDeck.value.slots?.[slot] === selectedId.value ? slot : null
  })
  // A watcher, as the deck also changes when one is added, deleted or imported
  watch(activeDeckId, () => {
    clickedSlot.value = null
  })

  // An empty key gets a new label
  const selectKey = (/** @type {DeckKey} */ { label, index }) => {
    if (label) selectedId.value = label.id
    else addLabel(index)
    clickedSlot.value = index
  }

  const selectLibraryLabel = (/** @type {Label} */ label) => {
    selectedId.value = label.id
    clickedSlot.value = null
  }

  /**
   * A clicked key is the selected one; a label selected in the library marks every key it is on.
   *
   * @param {number} slot
   * @param {Label | null} label
   */
  const isKeySelected = (slot, label) => {
    if (selectedSlot.value !== null) return slot === selectedSlot.value
    return !!label && selectedId.value === label.id
  }

  useEventListener(window, 'keydown', (e) => {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return
    if (!canClear() || isInControl(e.target) || selectedSlot.value === null) return
    clearSlot(selectedSlot.value)
  })

  return { selectKey, selectLibraryLabel, isKeySelected }
}
