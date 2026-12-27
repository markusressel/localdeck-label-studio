/** @import { Deck, DeckKey, Label } from '../../types.js' */
/** @import { TileCommand } from './tileCommand.js' */

import { computed, ref, shallowRef } from 'vue'
import { labelName } from '../../utils/labelName.js'

/**
 * Puts labels on keys with the keyboard. It does what dragging does: a copied label is stamped, a cut one leaves its key
 * or its place in the library.
 *
 * @param {object} options
 * @param {import('vue').Ref<Deck>} options.activeDeck
 * @param {(labelId: string, slot: number, fromSlot: number | null) => void} options.placeLabel
 * @param {(labelId: string, targetLabelId: string) => void} options.moveInLibrary
 * @param {(slot: number) => void} options.clearSlot
 * @param {(labelId: string) => void} options.editText
 */
export function useTileCommands({ activeDeck, placeLabel, moveInLibrary, clearSlot, editText }) {
  /**
   * `from` is where the label is cut from; null: it was copied.
   *
   * @type {import('vue').ShallowRef<{ label: Label, from: 'library' | { deckId: string, slot: number } | null } | null>}
   */
  const held = shallowRef(null)
  // Read out by screen readers, as nothing else tells what happened
  const message = ref('')

  // The key that a cut label leaves; null if it is on another deck, or was changed since
  const cutSlot = computed(() => {
    const { label, from } = held.value ?? {}
    if (!label || !from || from === 'library' || from.deckId !== activeDeck.value.id) return null
    return activeDeck.value.slots?.[from.slot] === label.id ? from.slot : null
  })

  const copy = (/** @type {Label} */ label) => {
    held.value = { label, from: null }
    message.value = `${labelName(label)} copied`
  }

  const cutKey = (/** @type {DeckKey} */ { label, index }) => {
    if (!label) return
    held.value = { label, from: { deckId: activeDeck.value.id, slot: index } }
    message.value = `${labelName(label)} cut`
  }

  const pasteOnKey = (/** @type {DeckKey} */ { index, number }) => {
    if (!held.value) return
    const { label } = held.value
    placeLabel(label.id, index, cutSlot.value)
    // The label was deleted since
    if (activeDeck.value.slots?.[index] !== label.id) return
    // It has left its place: the next key gets a copy
    held.value = { label, from: null }
    message.value = `${labelName(label)} is on key ${number}`
  }

  const pasteInLibrary = (/** @type {Label} */ target) => {
    if (held.value?.from !== 'library') return
    const { label } = held.value
    moveInLibrary(label.id, target.id)
    held.value = null
    message.value = `${labelName(label)} moved`
  }

  /**
   * @param {TileCommand} command
   * @param {DeckKey} key
   */
  const onKeyCommand = (command, key) => {
    if (command === 'paste') pasteOnKey(key)
    if (!key.label) return
    if (command === 'copy') copy(key.label)
    else if (command === 'cut') cutKey(key)
    else if (command === 'edit') editText(key.label.id)
    else if (command === 'clear') {
      clearSlot(key.index)
      message.value = `Key ${key.number} is empty`
    }
  }

  /**
   * @param {TileCommand} command
   * @param {Label} label
   */
  const onLibraryCommand = (command, label) => {
    if (command === 'copy') copy(label)
    else if (command === 'paste') pasteInLibrary(label)
    else if (command === 'edit') editText(label.id)
    else if (command === 'cut') {
      held.value = { label, from: 'library' }
      message.value = `${labelName(label)} cut`
    }
  }

  return { cutSlot, message, onKeyCommand, onLibraryCommand }
}
