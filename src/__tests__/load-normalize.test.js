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

// Imported files and saved data are repaired while they load, so the app can
// rely on their shape; valid files of older versions still load unchanged
describe('loading a project with broken parts', () => {
  let store

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
  })

  it('gives a deck without slots an empty slots object', () => {
    store.loadStateFromObject({
      version: 3,
      decks: [{ id: 'd', name: 'D', width: 6, height: 4 }],
      labels: [],
    })
    expect(store.decks.value[0].slots).toEqual({})
  })

  it('does not change the deck while looking up the label of a key', () => {
    // getLabelAtSlot runs while rendering, so it must not write to the state
    store.decks.value = [{ id: 'd', name: 'D', width: 6, height: 4 }]
    store.activeDeckId.value = 'd'
    expect(store.getLabelAtSlot(0)).toBeNull()
    expect(store.decks.value[0]).not.toHaveProperty('slots')
  })

  it('puts the deck size into 1 to 24, and uses 6 x 4 for no number', () => {
    store.loadStateFromObject({
      version: 3,
      decks: [
        { id: 'a', name: 'A', width: 0, height: 100, slots: {} },
        { id: 'b', name: 'B', width: 'wide', height: null, slots: {} },
        { id: 'c', name: 'C', width: 3.6, height: -2, slots: {} },
      ],
      labels: [],
    })
    expect(store.decks.value.map((d) => [d.width, d.height])).toEqual([
      [1, 24],
      [6, 4],
      [4, 1],
    ])
  })

  it('uses the default deck if decks is no list', () => {
    store.loadStateFromObject({ version: 3, decks: 'oops', labels: [{ id: 'a', text: 'A' }] })
    expect(store.decks.value).toEqual([
      { id: 'default', name: 'Main Deck', width: 6, height: 4, slots: {} },
    ])
    expect(store.activeDeck.value.id).toBe('default')
  })

  it('drops label entries that are no object, also in files of older versions', () => {
    store.loadStateFromObject({ labels: [null, { id: 'a', text: 'A', deckSlot: 0 }, 7] })
    expect(store.labels.value.map((l) => l.id)).toEqual(['a'])
    expect(store.decks.value[0].slots).toEqual({ 0: 'a' })
  })

  it('gives labels without an id, or with a taken one, an id of their own', () => {
    store.loadStateFromObject({
      version: 3,
      labels: [{ text: 'A' }, { id: 'x', text: 'B' }, { id: 'x', text: 'C' }, { id: 5, text: 'D' }],
    })
    const ids = store.labels.value.map((l) => l.id)
    expect(new Set(ids).size).toBe(4)
    ids.forEach((id) => expect(typeof id).toBe('string'))
    expect(ids[1]).toBe('x')
    expect(ids[3]).toBe('5')
  })

  it('drops keys that point to no label, and keeps the others', () => {
    store.loadStateFromObject({
      version: 3,
      decks: [
        {
          id: 'd',
          name: 'D',
          width: 6,
          height: 4,
          slots: { 0: 'a', 1: 'missing', 2: 5, bad: 'a' },
        },
      ],
      labels: [{ id: 'a' }, { id: 5 }],
    })
    expect(store.decks.value[0].slots).toEqual({ 0: 'a', 2: '5' })
  })

  it('shows the first deck if the active deck does not exist', () => {
    store.loadStateFromObject({
      version: 3,
      decks: [{ id: 'd', name: 'D', width: 6, height: 4, slots: {} }],
      activeDeckId: 'gone',
      labels: [],
    })
    expect(store.activeDeckId.value).toBe('d')
  })

  it('gives decks with the same id ids of their own', () => {
    store.loadStateFromObject({
      version: 3,
      decks: [
        { id: 'd', name: 'A', width: 6, height: 4, slots: {} },
        { id: 'd', name: 'B', width: 6, height: 4, slots: {} },
      ],
      labels: [],
    })
    const [a, b] = store.decks.value
    expect(a.id).toBe('d')
    expect(b.id).not.toBe('d')
  })

  it('keeps the current value of a setting of the wrong type', async () => {
    store.printGrid.value = ['x']
    store.loadStateFromObject({
      version: 3,
      labels: [],
      printGrid: 'nope',
      selectedPrintIds: 3,
      darkRoom: 'yes',
      globalTextSize: '12',
    })
    expect(store.darkRoom.value).toBe(false)
    expect(store.globalTextSize.value).toBe(10)
    expect(store.selectedPrintIds.value).toEqual([])
    await nextTick()
    expect(Array.isArray(store.printGrid.value)).toBe(true)
  })

  it('ignores a label size of 0, which would make the print sheet endless', async () => {
    store.loadStateFromObject({ version: 3, labels: [], width: 0, height: -5 })
    await nextTick()
    expect(store.labelWidth.value).toBe(14)
    expect(store.labelHeight.value).toBe(14)
    expect(Number.isFinite(store.totalPrintSlots.value)).toBe(true)
  })

  it('replaces entries of the print sheet that are no id with free places', () => {
    store.loadStateFromObject({
      version: 3,
      labels: [],
      printGrid: ['a', 3, null, { x: 1 }],
      selectedPrintIds: ['a', 2],
    })
    expect(store.selectedPrintIds.value).toEqual(['a'])
    expect(store.printGrid.value).toEqual(['a', null, null, null])
  })

  it('loads a valid file unchanged', () => {
    const file = {
      version: 3,
      decks: [{ id: 'k1', name: 'Hall', width: 5, height: 3, slots: { 0: 'l1', 20: 'l2' } }],
      activeDeckId: 'k1',
      width: 15,
      labels: [
        { id: 'l1', text: 'A', textSize: null },
        { id: 'l2', text: 'B', image: 'data:image/png;base64,AAAA' },
      ],
    }
    store.loadStateFromObject(JSON.parse(JSON.stringify(file)))
    expect(store.decks.value).toEqual(file.decks)
    expect(store.labels.value).toEqual(file.labels)
    expect(store.labelWidth.value).toBe(15)
  })
})
