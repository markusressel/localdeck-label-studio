/** @import { Label } from '../../types.js' */

import { ref, computed } from 'vue'
import { generateId } from '../../utils/ids.js'
import { visibleSlotIndexes } from '../../utils/deck.js'
import { STARTER_LABELS } from '../../utils/starterLabels.js'
import { createDecks } from './decks.js'

/**
 * The labels, the decks (decks.js) with the labels on their keys, the selected
 * label and the moves of labels between the label library and the keys.
 */
export function createLabelsAndDecks() {
  /** @type {import('vue').Ref<Label[]>} */
  const labels = ref([])
  /** @type {import('vue').Ref<string | null>} */
  const selectedId = ref(null)
  const deckStore = createDecks()
  const { decks, activeDeck, totalMatrixSlots } = deckStore

  const selectedItemIndex = computed(() => {
    if (!selectedId.value) return null
    const idx = labels.value.findIndex((l) => l.id === selectedId.value)
    return idx !== -1 ? idx : null
  })

  // The labels by id. It reads only the ids, so editing a label doesn't rebuild it
  const labelsById = computed(() => new Map(labels.value.map((l) => [l.id, l])))

  const getLabelById = (/** @type {string} */ id) => labelsById.value.get(id)

  // The label on a key of the active deck, or null. Called while rendering, so
  // it only reads: decks get their slots when they are created or loaded.
  const getLabelAtSlot = (/** @type {number} */ slotIndex) => {
    const labelId = activeDeck.value.slots?.[slotIndex]
    if (!labelId) return null
    return labelsById.value.get(labelId) || null
  }

  /**
   * @param {{ text?: string, icon?: string }} [overrides] - empty for a new label with a text and an icon
   * @param {number | null} [slot] - the key of the active deck to put it on, null for none
   */
  const addLabel = (overrides = {}, slot = null) => {
    const newProps =
      Object.keys(overrides).length > 0 ? overrides : { text: 'New Label', icon: 'mdi:home' }
    const newId = generateId(labelsById.value)
    labels.value.push({
      id: newId,
      text: newProps.text,
      textSize: null,
      textColor: null,
      icon: newProps.icon,
      iconSize: null,
      iconColor: null,
      image: null,
      lightColor: null,
      lightBrightness: null,
      lightEffect: null,
    })

    if (slot !== null) {
      if (!activeDeck.value.slots) activeDeck.value.slots = {}
      activeDeck.value.slots[slot] = newId
    }
    return newId
  }

  /**
   * Applies changes to a label in place, keeping its identity for everything that references it.
   *
   * @param {string} id
   * @param {Partial<Label>} patch
   */
  const updateLabel = (id, patch) => {
    const label = labelsById.value.get(id)
    if (label) Object.assign(label, patch)
  }

  // Put unused library labels on the empty keys of the active deck
  const fillMatrix = () => {
    const deck = activeDeck.value
    if (!deck.slots) deck.slots = {}

    const usedLabelIds = new Set(visibleSlotIndexes(deck).map((slotIdx) => deck.slots[slotIdx]))
    const availableLabels = labels.value.filter((l) => !usedLabelIds.has(l.id))

    let availableIdx = 0

    for (let i = 0; i < totalMatrixSlots.value; i++) {
      if (!deck.slots[i]) {
        if (availableIdx < availableLabels.length) {
          deck.slots[i] = availableLabels[availableIdx].id
          availableIdx++
        } else {
          break
        }
      }
    }
  }

  // Put the starter labels on the keys of the active deck (first run)
  const seedDefaultLabels = () => {
    STARTER_LABELS.slice(0, totalMatrixSlots.value).forEach((label, i) => {
      if (!getLabelAtSlot(i)) addLabel(label, i)
    })
  }

  // The label that was just made to be filled in: the editor puts the cursor into its text once, and clears this
  /** @type {import('vue').Ref<string | null>} */
  const labelToFill = ref(null)

  /**
   * Adds a label for the user to fill in: selects it, and the editor puts the cursor into its text.
   *
   * @param {number | null} [slot] - the key of the active deck to put it on, null for none
   */
  const addLabelToFill = (slot = null) => {
    editLabelText(addLabel({}, slot))
  }

  /** Selects a label, and the editor puts the cursor into its text. */
  const editLabelText = (/** @type {string} */ id) => {
    selectedId.value = id
    labelToFill.value = id
  }

  const duplicateSelected = () => {
    if (selectedItemIndex.value === null) return
    const toDuplicate = labels.value[selectedItemIndex.value]
    const newId = generateId(labelsById.value)
    const newIndex = selectedItemIndex.value + 1
    labels.value.splice(newIndex, 0, {
      ...toDuplicate,
      id: newId,
      // Duplicates go to library
    })
    selectedId.value = newId
  }

  const removeSelected = () => {
    const idx = selectedItemIndex.value
    if (idx === null) return
    const removedId = labels.value[idx].id
    labels.value.splice(idx, 1)
    decks.value.forEach((d) => {
      if (d.slots) {
        Object.keys(d.slots).forEach((key) => {
          if (d.slots[key] === removedId) delete d.slots[key]
        })
      }
    })

    if (labels.value.length === 0) {
      selectedId.value = null
    } else if (idx >= labels.value.length) {
      selectedId.value = labels.value[labels.value.length - 1].id
    } else {
      selectedId.value = labels.value[idx].id
    }
  }

  /**
   * Library labels are stamped onto the slot (they can be on several slots); labels from another slot (fromSlot =
   * its index) move there, swapping with any occupant.
   *
   * @param {string} labelId
   * @param {number} targetSlotIndex
   * @param {number | null} [fromSlot]
   */
  const placeLabelInSlot = (labelId, targetSlotIndex, fromSlot = null) => {
    if (!labelsById.value.has(labelId)) return
    const deck = activeDeck.value
    if (!deck.slots) deck.slots = {}
    const targetLabel = getLabelAtSlot(targetSlotIndex)

    if (fromSlot === null) {
      deck.slots[targetSlotIndex] = labelId
    } else if (targetLabel && targetLabel.id !== labelId) {
      deck.slots[fromSlot] = targetLabel.id
      deck.slots[targetSlotIndex] = labelId
    } else if (!targetLabel) {
      delete deck.slots[fromSlot]
      deck.slots[targetSlotIndex] = labelId
    }
  }

  // Empty a key of the active deck; its label stays in the library
  const clearSlot = (/** @type {number} */ slotIndex) => {
    if (activeDeck.value.slots) delete activeDeck.value.slots[slotIndex]
  }

  /**
   * Reorders the library: moves a label to another label's position.
   *
   * @param {string} labelId
   * @param {string} targetLabelId
   */
  const moveLibraryLabel = (labelId, targetLabelId) => {
    const draggedIndex = labels.value.findIndex((l) => l.id === labelId)
    const targetIndex = labels.value.findIndex((l) => l.id === targetLabelId)
    if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) return
    const [draggedLabel] = labels.value.splice(draggedIndex, 1)
    labels.value.splice(targetIndex, 0, draggedLabel)
  }

  // Whether a label is dragged between the label library and the keys
  const isDragging = ref(false)

  return {
    ...deckStore,
    labels,
    labelsById,
    selectedId,
    selectedItemIndex,
    getLabelById,
    getLabelAtSlot,
    addLabel,
    addLabelToFill,
    labelToFill,
    editLabelText,
    updateLabel,
    fillMatrix,
    seedDefaultLabels,
    duplicateSelected,
    removeSelected,
    placeLabelInSlot,
    clearSlot,
    moveLibraryLabel,
    isDragging,
  }
}
