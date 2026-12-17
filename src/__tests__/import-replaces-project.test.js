import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore } from '../composables/useStore.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  }
}

// Import a JSON text through importData, as the file input of the header does
const importText = async (store, text) => {
  const event = { target: { files: [new File([text], 'project.json')], value: 'project.json' } }
  store.importData(event)
  await vi.waitFor(() => expect(event.target.value).toBe(''))
}

describe('importing a project', () => {
  let store
  let alertSpy

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
    store.addLabel({ text: 'Old' }, 0)
    store.addDeck('Old Deck')
    alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => vi.restoreAllMocks())

  it('replaces the labels with an empty list', async () => {
    const decks = [{ id: 'new', name: 'New Deck', width: 6, height: 4, slots: {} }]
    await importText(store, JSON.stringify({ version: 3, decks, labels: [] }))
    expect(store.decks.value.map(d => d.name)).toEqual(['New Deck'])
    expect(store.labels.value).toEqual([])
    expect(alertSpy).not.toHaveBeenCalled()
  })

  it('replaces the labels when the file has none', async () => {
    const decks = [{ id: 'new', name: 'New Deck', width: 6, height: 4, slots: {} }]
    await importText(store, JSON.stringify({ version: 3, decks }))
    expect(store.labels.value).toEqual([])
  })

  it('imports a file with only labels', async () => {
    const labels = [{ id: 'a', text: 'New' }]
    await importText(store, JSON.stringify({ version: 3, labels }))
    expect(store.labels.value.map(l => l.text)).toEqual(['New'])
    expect(store.decks.value.map(d => d.name)).toEqual(['Main Deck'])
  })

  it.each([
    ['an empty object', '{}'],
    ['an array', '[]'],
    ['a number', '42'],
    ['null', 'null'],
    ['an object without decks or labels', '{"foo": 1}']
  ])('rejects %s and keeps the project', async (_, text) => {
    const before = JSON.stringify(store.getStateObject())
    await importText(store, text)
    expect(alertSpy).toHaveBeenCalledWith('Invalid JSON file')
    expect(JSON.stringify(store.getStateObject())).toBe(before)
  })
})
