import { ref, computed } from 'vue'
import { generateId } from '../../utils/ids.js'
import { createDeck, createDefaultDecks, resizeDeck } from '../../utils/deck.js'
import { clampDeckSize } from '../../utils/projectFormat.js'

/** The decks: which one is shown, their names and sizes. */
export function createDecks() {
  const decks = ref(createDefaultDecks())
  const activeDeckId = ref('default')

  const activeDeck = computed(
    () => decks.value.find((d) => d.id === activeDeckId.value) || decks.value[0],
  )
  /** @typedef {(deckId: string, moves: Record<string, string>) => void} SlotMoveListener */
  /**
   * Called with { oldSlot: newSlot } when keys move to another slot.
   *
   * @type {SlotMoveListener[]}
   */
  const slotMoveListeners = []
  const onSlotsMoved = (/** @type {SlotMoveListener} */ listener) =>
    slotMoveListeners.push(listener)
  /**
   * The size of the active deck: whole numbers from 1 to 24; no number keeps the size.
   * Labels keep their column and row (see resizeDeck).
   *
   * @param {number} width
   * @param {number} height
   */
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

  /**
   * Deck names are trimmed; a blank name is not a name.
   *
   * @param {string} [name]
   */
  const cleanName = (name) => (typeof name === 'string' ? name.trim() : '')

  /** @param {string} [name] */
  const addDeck = (name) => {
    const id = generateId(new Set(decks.value.map((d) => d.id)))
    decks.value.push(createDeck(id, cleanName(name) || 'New Deck'))
    activeDeckId.value = id
    return id
  }

  /**
   * @param {string} id
   * @param {string} name
   */
  const renameDeck = (id, name) => {
    const deck = decks.value.find((d) => d.id === id)
    const clean = cleanName(name)
    if (deck && clean) deck.name = clean
  }

  // The last deck cannot be removed; switches to the first remaining deck
  const removeDeck = (/** @type {string} */ id) => {
    if (decks.value.length <= 1) return false
    const idx = decks.value.findIndex((d) => d.id === id)
    if (idx === -1) return false
    decks.value.splice(idx, 1)
    if (activeDeckId.value === id) activeDeckId.value = decks.value[0].id
    return true
  }

  return {
    onSlotsMoved,
    decks,
    activeDeckId,
    activeDeck,
    matrixWidth,
    matrixHeight,
    totalMatrixSlots,
    addDeck,
    renameDeck,
    removeDeck,
  }
}
