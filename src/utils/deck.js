/** @import { Deck } from '../types.js' */

// Deck helpers without state. A deck is { id, name, width, height, slots },
// where slots maps the position of a key ("0" is the top left key) to a label id.

/**
 * @param {string} id
 * @param {string} name
 * @returns {Deck}
 */
export const createDeck = (id, name) => ({ id, name, width: 6, height: 4, slots: {} })

export const createDefaultDecks = () => [createDeck('default', 'Main Deck')]

// The slots of a deck's visible keys: a deck made smaller keeps the labels of
// its hidden keys in `slots`, so they come back when it grows again
/** @param {Deck} deck */
export const visibleSlotIndexes = (deck) => {
  if (!deck.slots) return []
  return Object.keys(deck.slots).filter((slotIdx) => Number(slotIdx) < deck.width * deck.height)
}

/*
 * A visible key's slot counts row by row: row * width + column. A key hidden
 * by a smaller deck is kept from HIDDEN_SLOT_BASE on, counted with the largest
 * width (24, MAX_DECK_SIZE), so its column and row survive any later size.
 * Both are above every visible slot (at most 24 x 24 = 576). Older projects
 * kept hidden keys right after the visible ones, counted with the deck's width.
 */
export const HIDDEN_SLOT_BASE = 1000
const HIDDEN_ROW_LENGTH = 24

/**
 * The column and row of a slot in a deck of the given width.
 *
 * @param {string | number} slotIdx
 * @param {number} width
 */
export const slotPosition = (slotIdx, width) => {
  const index = Number(slotIdx)
  if (index >= HIDDEN_SLOT_BASE) {
    const hidden = index - HIDDEN_SLOT_BASE
    return { col: hidden % HIDDEN_ROW_LENGTH, row: Math.floor(hidden / HIDDEN_ROW_LENGTH) }
  }
  return { col: index % width, row: Math.floor(index / width) }
}

/**
 * Give a deck a new size. Every label stays in its column and row: labels
 * outside the new size are hidden and come back when the deck grows again.
 * Returns the moved keys as { oldSlot: newSlot }, so references to a key (the
 * ticks of the print list) can follow it.
 *
 * @param {Deck} deck
 * @param {number} width
 * @param {number} height
 */
export const resizeDeck = (deck, width, height) => {
  /** @type {Record<string, string>} */
  const slots = {}
  /** @type {Record<string, string>} */
  const moves = {}
  // Visible keys first: a hidden entry can't take the place of a label in sight
  const entries = Object.entries(deck.slots || {}).sort(([a], [b]) => Number(a) - Number(b))
  for (const [slotIdx, labelId] of entries) {
    const { col, row } = slotPosition(slotIdx, deck.width)
    const fits = col < width && row < height
    const target = fits ? row * width + col : HIDDEN_SLOT_BASE + row * HIDDEN_ROW_LENGTH + col
    if (!(target in slots)) {
      slots[target] = labelId
      if (String(target) !== slotIdx) moves[slotIdx] = String(target)
    }
  }
  deck.width = width
  deck.height = height
  deck.slots = slots
  return moves
}
