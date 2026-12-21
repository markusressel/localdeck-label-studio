import { describe, it, expect, beforeEach } from 'vitest'
import { createStore } from '../composables/useStore.js'
import { getKeyNumber } from '../utils/keyNumber.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

describe('print checklist hint', () => {
  let store

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
  })

  it('shows the number of the key as the deck shows it', () => {
    // On a 6 x 4 deck, the top left key (position 0) has the number 19, the bottom left one (position 18) the number 1
    const topLeft = store.addLabel({ text: 'Top left' })
    const bottomLeft = store.addLabel({ text: 'Bottom left' })
    store.decks.value[0].slots = { 0: topLeft, 18: bottomLeft }
    const hintOf = (id) => store.printChecklistItems.value.find((i) => i.labelId === id).hint
    expect(hintOf(topLeft)).toBe('Slot 19')
    expect(hintOf(bottomLeft)).toBe('Slot 1')
  })

  it('lists no deck entry for a key hidden by a smaller deck', () => {
    const id = store.addLabel({ text: 'Hidden' })
    store.decks.value[0].slots = { 30: id }
    const items = store.printChecklistItems.value.filter((i) => i.labelId === id)
    expect(items).toHaveLength(1)
    expect(items[0].category).toBe('Library (Unused)')
    expect(items[0].hint).toBe('')
  })
})

describe('getKeyNumber', () => {
  it('counts from the bottom left key, row by row', () => {
    expect(getKeyNumber(18, 6, 4)).toBe(1)
    expect(getKeyNumber(23, 6, 4)).toBe(6)
    expect(getKeyNumber(0, 6, 4)).toBe(19)
    expect(getKeyNumber('5', 6, 4)).toBe(24)
  })

  it('returns null for a key outside the deck', () => {
    expect(getKeyNumber(24, 6, 4)).toBeNull()
  })
})
