import { describe, it, expect, beforeEach } from 'vitest'
import { createStore } from '../composables/useStore.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  }
}

// A deck made smaller keeps the labels of its hidden keys in `slots`, so they
// come back when it grows again, but they are not on a visible key
describe('labels hidden on a smaller deck', () => {
  let store
  let visibleId
  let hiddenId

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
    visibleId = store.addLabel({ text: 'Visible' }, 0)
    hiddenId = store.addLabel({ text: 'Hidden' }, 23) // last key of the 6x4 deck
    store.matrixHeight.value = 3 // 18 keys: key 23 is hidden
  })

  it('keeps the hidden entry in the deck', () => {
    expect(store.activeDeck.value.slots[23]).toBe(hiddenId)
  })

  it('lists only visible keys under the deck in the print checklist', () => {
    const deckItems = store.printChecklistItems.value.filter(i => i.id.startsWith('deck-'))
    expect(deckItems.map(i => i.labelId)).toEqual([visibleId])
  })

  it('lists a label that is only on hidden keys as unused', () => {
    const unused = store.printChecklistItems.value.filter(i => i.category === 'Library (Unused)')
    expect(unused.map(i => i.labelId)).toEqual([hiddenId])
  })

  it('lists the hidden key again when the deck grows', () => {
    store.matrixHeight.value = 4
    const deckItems = store.printChecklistItems.value.filter(i => i.id.startsWith('deck-'))
    expect(deckItems.map(i => i.labelId)).toEqual([visibleId, hiddenId])
  })

  it('drops a ticked hidden key from the printed labels', () => {
    store.matrixHeight.value = 4
    store.selectedPrintIds.value = store.printChecklistItems.value.map(i => i.id)
    store.matrixHeight.value = 3
    expect(store.explicitlyPrintedLabels.value.map(i => i.labelId)).toEqual([visibleId])
  })

  it('fills empty keys with labels that are only on hidden keys', () => {
    store.fillMatrix()
    expect(store.activeDeck.value.slots[1]).toBe(hiddenId)
    expect(store.activeDeck.value.slots[23]).toBe(hiddenId)
  })
})
