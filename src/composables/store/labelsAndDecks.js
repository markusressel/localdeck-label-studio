import { ref, computed } from 'vue'
import { generateId } from '../../utils/ids.js'
import { createDeck, createDefaultDecks, visibleSlotIndexes, resizeDeck } from '../../utils/deck.js'
import { getRandomStarterLabel } from '../../utils/starterLabels.js'
import { clampDeckSize } from '../../utils/projectFormat.js'

/**
 * The labels, the decks with the labels on their keys, the selected label and
 * the drag and drop between the label library and the keys.
 */
export function createLabelsAndDecks() {
  const labels = ref([])
  const selectedId = ref(null)
  const decks = ref(createDefaultDecks())
  const activeDeckId = ref('default')

  const activeDeck = computed(
    () => decks.value.find((d) => d.id === activeDeckId.value) || decks.value[0],
  )
  // The size of the active deck: whole numbers from 1 to 24; no number keeps the size.
  // Labels keep their column and row (see resizeDeck).
  // Listeners called with (deckId, { oldSlot: newSlot }) when keys move to another slot
  const slotMoveListeners = []
  const onSlotsMoved = (listener) => slotMoveListeners.push(listener)
  const resizeActiveDeck = (width, height) => {
    const deck = activeDeck.value
    if (width === deck.width && height === deck.height) return
    const moves = resizeDeck(deck, width, height)
    if (Object.keys(moves).length) slotMoveListeners.forEach((listener) => listener(deck.id, moves))
  }
  const matrixWidth = computed({
    get: () => activeDeck.value.width,
    set: (v) => resizeActiveDeck(clampDeckSize(v, activeDeck.value.width), activeDeck.value.height),
  })
  const matrixHeight = computed({
    get: () => activeDeck.value.height,
    set: (v) => resizeActiveDeck(activeDeck.value.width, clampDeckSize(v, activeDeck.value.height)),
  })
  const totalMatrixSlots = computed(() => matrixWidth.value * matrixHeight.value)

  const selectedItemIndex = computed(() => {
    if (!selectedId.value) return null
    const idx = labels.value.findIndex((l) => l.id === selectedId.value)
    return idx !== -1 ? idx : null
  })

  // The labels by id. It reads only the ids, so editing a label doesn't rebuild it
  const labelsById = computed(() => new Map(labels.value.map((l) => [l.id, l])))

  const getLabelById = (id) => labelsById.value.get(id)

  // The label on a key of the active deck, or null. Called while rendering, so
  // it only reads: decks get their slots when they are created or loaded.
  const getLabelAtSlot = (slotIndex) => {
    const labelId = activeDeck.value.slots?.[slotIndex]
    if (!labelId) return null
    return labelsById.value.get(labelId) || null
  }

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

  // Apply changes to a label in place, keeping its identity for everything that references it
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

  // Populate every empty slot of the active deck with a new starter label (first run)
  const seedDefaultLabels = () => {
    for (let i = 0; i < totalMatrixSlots.value; i++) {
      if (!getLabelAtSlot(i)) addLabel(getRandomStarterLabel(), i)
    }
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

  // Deck names are trimmed; a blank name is not a name
  const cleanName = (name) => (typeof name === 'string' ? name.trim() : '')

  const addDeck = (name) => {
    const id = generateId(new Set(decks.value.map((d) => d.id)))
    decks.value.push(createDeck(id, cleanName(name) || 'New Deck'))
    activeDeckId.value = id
    return id
  }

  const renameDeck = (id, name) => {
    const deck = decks.value.find((d) => d.id === id)
    const clean = cleanName(name)
    if (deck && clean) deck.name = clean
  }

  // The last deck cannot be removed; switches to the first remaining deck
  const removeDeck = (id) => {
    if (decks.value.length <= 1) return false
    const idx = decks.value.findIndex((d) => d.id === id)
    if (idx === -1) return false
    decks.value.splice(idx, 1)
    if (activeDeckId.value === id) activeDeckId.value = decks.value[0].id
    return true
  }

  // Library labels are stamped onto the slot (they can be on several slots);
  // labels from another slot (fromSlot = its index) move there, swapping with any occupant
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
  const clearSlot = (slotIndex) => {
    if (activeDeck.value.slots) delete activeDeck.value.slots[slotIndex]
  }

  // Reorder the library: move a label to another label's position
  const moveLibraryLabel = (labelId, targetLabelId) => {
    const draggedIndex = labels.value.findIndex((l) => l.id === labelId)
    const targetIndex = labels.value.findIndex((l) => l.id === targetLabelId)
    if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) return
    const [draggedLabel] = labels.value.splice(draggedIndex, 1)
    labels.value.splice(targetIndex, 0, draggedLabel)
  }

  // Drag and drop between the label library and the keys. The drag image is
  // UI work: DeckWorkspace sets it (components/dragGhost.js).
  const isDragging = ref(false)
  const dragOverTarget = ref(null)

  const onDragStart = (e, label, source = 'library') => {
    isDragging.value = true
    e.dataTransfer.setData('text/plain', label.id)
    e.dataTransfer.setData('source', source)
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDragEnd = () => {
    isDragging.value = false
    dragOverTarget.value = null
  }

  const onDropDeckSlot = (e, targetSlotIndex) => {
    dragOverTarget.value = null
    const draggedId = e.dataTransfer.getData('text/plain')
    if (!draggedId) return
    const source = e.dataTransfer.getData('source')
    const fromSlot = source === 'library' ? null : Number.parseInt(source, 10)
    // A drag without a known source (not from the library or a key) is ignored
    if (Number.isNaN(fromSlot)) return
    placeLabelInSlot(draggedId, targetSlotIndex, fromSlot)
  }

  const onDropLibrary = (e, targetLabel) => {
    dragOverTarget.value = null
    const draggedId = e.dataTransfer.getData('text/plain')
    if (draggedId) moveLibraryLabel(draggedId, targetLabel.id)
  }

  return {
    onSlotsMoved,
    labels,
    labelsById,
    selectedId,
    selectedItemIndex,
    decks,
    activeDeckId,
    activeDeck,
    matrixWidth,
    matrixHeight,
    totalMatrixSlots,
    getLabelById,
    getLabelAtSlot,
    addLabel,
    updateLabel,
    fillMatrix,
    seedDefaultLabels,
    duplicateSelected,
    removeSelected,
    addDeck,
    renameDeck,
    removeDeck,
    placeLabelInSlot,
    clearSlot,
    moveLibraryLabel,
    isDragging,
    dragOverTarget,
    onDragStart,
    onDragEnd,
    onDropDeckSlot,
    onDropLibrary,
  }
}
