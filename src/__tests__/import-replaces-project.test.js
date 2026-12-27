import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore, useStore } from '../composables/useStore.js'
import { useProjectFile } from '../composables/useProjectFile.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

const INVALID_FILES = [
  ['an empty object', '{}'],
  ['an array', '[]'],
  ['a number', '42'],
  ['null', 'null'],
  ['an object without decks or labels', '{"foo": 1}'],
  ['no JSON at all', '{not json'],
]

describe('importing a project', () => {
  let store

  beforeEach(() => {
    store = createStore({ storage: createMemoryStorage() })
    store.addLabel({ text: 'Old' }, 0)
    store.addDeck('Old Deck')
  })

  it('replaces the labels with an empty list', () => {
    const decks = [{ id: 'new', name: 'New Deck', width: 6, height: 4, slots: {} }]
    expect(store.importProject(JSON.stringify({ version: 3, decks, labels: [] }))).toBe(false)
    expect(store.decks.value.map((d) => d.name)).toEqual(['New Deck'])
    expect(store.labels.value).toEqual([])
  })

  it('replaces the labels when the file has none', () => {
    const decks = [{ id: 'new', name: 'New Deck', width: 6, height: 4, slots: {} }]
    store.importProject(JSON.stringify({ version: 3, decks }))
    expect(store.labels.value).toEqual([])
  })

  it('imports a file with only labels', () => {
    const labels = [{ id: 'a', text: 'New' }]
    expect(store.importProject(JSON.stringify({ version: 3, labels }))).toBe(true)
    expect(store.labels.value.map((l) => l.text)).toEqual(['New'])
    expect(store.decks.value.map((d) => d.name)).toEqual(['Main Deck'])
  })

  it('imports what it exported', () => {
    const exported = store.exportProject()
    const other = createStore({ storage: createMemoryStorage() })
    other.importProject(exported)
    expect(other.exportProject()).toBe(exported)
  })

  it.each(INVALID_FILES)('rejects %s and keeps the project', (_, text) => {
    const before = store.exportProject()
    expect(() => store.importProject(text)).toThrow()
    expect(store.exportProject()).toBe(before)
  })
})

// The file input of the header, as App.vue wires it
describe('the Import button', () => {
  // Choose a file with `text` in the file input
  const chooseFile = async (text) => {
    const importing = useProjectFile()
    const event = { target: { files: [new File([text], 'project.json')], value: 'project.json' } }
    await importing.importData(event)
    // Lets the same file be chosen again
    expect(event.target.value).toBe('')
    return importing
  }
  const FILE = JSON.stringify({ version: 3, labels: [{ id: 'a', text: 'From file' }] })

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => vi.restoreAllMocks())

  it('loads the chosen file only after the user confirms it', async () => {
    const before = useStore().exportProject()
    const { pendingImport, importFailed, confirmImport } = await chooseFile(FILE)
    expect(pendingImport.value).not.toBeNull()
    expect(useStore().exportProject()).toBe(before)

    confirmImport()
    expect(useStore().labels.value.map((l) => l.text)).toEqual(['From file'])
    expect(pendingImport.value).toBeNull()
    expect(importFailed.value).toBe(false)
  })

  it('keeps the project when the question is cancelled', async () => {
    const before = useStore().exportProject()
    const { pendingImport, cancelImport } = await chooseFile(FILE)
    cancelImport()
    expect(pendingImport.value).toBeNull()
    expect(useStore().exportProject()).toBe(before)
  })

  it.each(INVALID_FILES)('says so for %s and keeps the project', async (_, text) => {
    const before = useStore().exportProject()
    const { pendingImport, importFailed } = await chooseFile(text)
    expect(importFailed.value).toBe(true)
    expect(pendingImport.value).toBeNull()
    expect(useStore().exportProject()).toBe(before)
  })
})
