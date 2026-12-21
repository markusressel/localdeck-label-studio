import { describe, it, expect, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

// Ticks are kept per key; a tick of a key that lost its label must not tick
// the next label put there
describe('ticks of entries that are gone', () => {
  let store
  let labelId
  const keyTick = () => `deck-${store.activeDeckId.value}-slot-0`

  beforeEach(async () => {
    store = createStore({ storage: createMemoryStorage(), lifecycleTarget: null })
    store.labels.value = []
    labelId = store.addLabel({ text: 'Light' }, 0)
    store.selectedPrintIds.value = [keyTick()]
    await nextTick()
  })

  it('drops the tick of a key whose label was removed', async () => {
    store.selectedId.value = labelId
    store.removeSelected()
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual([])

    store.addLabel({ text: 'New' }, 0)
    await nextTick()
    expect(store.explicitlyPrintedLabels.value).toEqual([])
  })

  it('drops the ticks of a removed deck', async () => {
    const deckId = store.activeDeckId.value
    store.addDeck('Second')
    store.removeDeck(deckId)
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual([])
  })

  it('drops the tick of a library entry whose label was removed or put on a key', async () => {
    const spare = store.addLabel({ text: 'Spare' })
    const other = store.addLabel({ text: 'Other' })
    store.selectedPrintIds.value = [`unused-${spare}`, `unused-${other}`]
    await nextTick()

    store.selectedId.value = spare
    store.removeSelected()
    store.placeLabelInSlot(other, 1)
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual([])
  })

  it('keeps the tick of a key hidden by making the deck smaller', async () => {
    const hidden = store.addLabel({ text: 'Hidden' }, 23)
    const hiddenTick = `deck-${store.activeDeckId.value}-slot-23`
    store.selectedPrintIds.value = [keyTick(), hiddenTick]
    await nextTick()

    store.matrixHeight.value = 3 // key 23 is hidden, kept as slot 1077 (column 5, row 3)
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual([
      keyTick(),
      `deck-${store.activeDeckId.value}-slot-1077`,
    ])

    store.matrixHeight.value = 4
    await nextTick()
    expect(store.explicitlyPrintedLabels.value.map((item) => item.labelId)).toEqual([
      labelId,
      hidden,
    ])
  })

  it('moves the ticks with their keys when the deck gets fewer columns', async () => {
    const moved = store.addLabel({ text: 'Moved' }, 7) // column 1, row 1
    const deckId = store.activeDeckId.value
    store.selectedPrintIds.value = [`deck-${deckId}-slot-7`]
    await nextTick()

    store.matrixWidth.value = 4 // column 1, row 1 is now slot 5
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual([`deck-${deckId}-slot-5`])
    expect(store.explicitlyPrintedLabels.value.map((item) => item.labelId)).toEqual([moved])
  })

  it('drops stale ticks of a loaded project and keeps the others', async () => {
    store.loadStateFromObject({
      version: 3,
      decks: [{ id: 'd1', name: 'Hall', width: 6, height: 4, slots: { 0: 'a' } }],
      activeDeckId: 'd1',
      labels: [{ id: 'a' }, { id: 'b' }],
      selectedPrintIds: [
        'deck-d1-slot-0',
        'deck-d1-slot-5',
        'deck-gone-slot-0',
        'unused-b',
        'unused-gone',
      ],
    })
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual(['deck-d1-slot-0', 'unused-b'])
  })
})
