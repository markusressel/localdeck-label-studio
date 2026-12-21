import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore, useStore } from '../composables/useStore.js'
import { useProjectFile, IMPORT_CONFIRMATION } from '../composables/useProjectFile.js'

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
  let alertSpy, confirmSpy

  // Choose a file with `text` in the file input
  const chooseFile = async (text) => {
    const { importData } = useProjectFile()
    const event = { target: { files: [new File([text], 'project.json')], value: 'project.json' } }
    await importData(event)
    return event
  }

  beforeEach(() => {
    alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => {})
    confirmSpy = vi.spyOn(globalThis, 'confirm').mockImplementation(() => true)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => vi.restoreAllMocks())

  it('loads the chosen file after asking, and clears the input, so the same file can be chosen again', async () => {
    const event = await chooseFile(
      JSON.stringify({ version: 3, labels: [{ id: 'a', text: 'From file' }] }),
    )
    expect(confirmSpy).toHaveBeenCalledWith(IMPORT_CONFIRMATION)
    expect(useStore().labels.value.map((l) => l.text)).toEqual(['From file'])
    expect(event.target.value).toBe('')
    expect(alertSpy).not.toHaveBeenCalled()
  })

  it('keeps the project when the question is cancelled', async () => {
    confirmSpy.mockImplementation(() => false)
    const before = useStore().exportProject()
    const event = await chooseFile(
      JSON.stringify({ version: 3, labels: [{ id: 'b', text: 'Not wanted' }] }),
    )
    expect(useStore().exportProject()).toBe(before)
    expect(event.target.value).toBe('')
  })

  it.each(INVALID_FILES)('says so for %s and keeps the project', async (_, text) => {
    const before = useStore().exportProject()
    const event = await chooseFile(text)
    expect(alertSpy).toHaveBeenCalledWith('Invalid JSON file')
    expect(confirmSpy).not.toHaveBeenCalled()
    expect(useStore().exportProject()).toBe(before)
    expect(event.target.value).toBe('')
  })
})
