import { describe, it, expect, beforeEach } from 'vitest'
import { createStore } from '../composables/useStore.js'
import { resizeDeck, slotPosition, HIDDEN_SLOT_BASE } from '../utils/deck.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

// Where each label sits, as "column,row"
const positions = (deck) =>
  Object.fromEntries(
    Object.entries(deck.slots).map(([slotIdx, id]) => {
      const { col, row } = slotPosition(slotIdx, deck.width)
      return [id, `${col},${row}`]
    }),
  )

describe('resizing a deck', () => {
  let store
  let deck
  let a, b, c

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
    deck = store.activeDeck.value // 6 x 4
    a = store.addLabel({ text: 'A' }, 0) // column 0, row 0
    b = store.addLabel({ text: 'B' }, 5) // column 5, row 0: the last key of the first row
    c = store.addLabel({ text: 'C' }, 7) // column 1, row 1
  })

  it('keeps every label in its column and row with fewer columns', () => {
    store.matrixWidth.value = 5
    expect(store.getLabelAtSlot(0).id).toBe(a)
    // C stays in column 1 of row 1, now slot 6; B no longer slides to the start of row 1
    expect(store.getLabelAtSlot(6).id).toBe(c)
    expect(store.getLabelAtSlot(5)).toBeNull()
    expect(positions(store.activeDeck.value)).toEqual({ [a]: '0,0', [b]: '5,0', [c]: '1,1' })
  })

  it('brings a hidden label back to its key when the deck grows again', () => {
    store.matrixWidth.value = 3
    store.matrixHeight.value = 1
    store.matrixWidth.value = 6
    store.matrixHeight.value = 4
    expect(store.activeDeck.value.slots).toEqual({ 0: a, 5: b, 7: c })
  })

  it('keeps the labels with more columns', () => {
    store.matrixWidth.value = 8
    expect(store.activeDeck.value.slots).toEqual({ 0: a, 5: b, 9: c })
  })

  it('reads the hidden keys of older projects, counted with the width of the deck', () => {
    // An older project kept the key at column 2, row 5 right after the visible keys
    deck.slots = { 0: a, [5 * 6 + 2]: b }
    resizeDeck(deck, 6, 6)
    expect(deck.slots).toEqual({ 0: a, 32: b })
  })

  it('never lets a hidden entry replace a label in sight', () => {
    deck.slots = { 0: a, [HIDDEN_SLOT_BASE]: b } // a hand-edited file: both on column 0, row 0
    resizeDeck(deck, 6, 4)
    expect(deck.slots).toEqual({ 0: a })
  })
})
