import { describe, it, expect, afterEach, vi } from 'vitest'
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

// App.vue seeds starter labels when loadState() returns false: that must mean
// a first run (nothing saved), not a project whose labels were all deleted
describe('loadState and the starter labels', () => {
  afterEach(() => vi.restoreAllMocks())

  it('reports a first run when nothing is saved', () => {
    const store = createStore({ storage: createMemoryStorage() })
    expect(store.loadState()).toBe(false)
  })

  it('reports a saved project without labels as loaded', async () => {
    const storage = createMemoryStorage()
    const first = createStore({ storage })
    first.seedDefaultLabels()
    await nextTick()
    while (first.labels.value.length > 0) {
      first.selectedId.value = first.labels.value[0].id
      first.removeSelected()
    }
    first.renameDeck('default', 'Kept Deck')
    await nextTick()
    first.flushSave()

    const reopened = createStore({ storage })
    expect(reopened.loadState()).toBe(true)
    expect(reopened.labels.value).toEqual([])
    expect(reopened.decks.value[0].name).toBe('Kept Deck')
  })

  it('puts a different label on each key', () => {
    const store = createStore({ storage: createMemoryStorage() })
    store.seedDefaultLabels()
    expect(new Set(store.labels.value.map((l) => l.text)).size).toBe(24)
    expect(new Set(store.labels.value.map((l) => l.icon)).size).toBe(24)
  })

  it('reports unreadable saved data as not loaded', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createMemoryStorage()
    storage.setItem('localdeck-labels', '{not json')
    const store = createStore({ storage })
    expect(store.loadState()).toBe(false)
  })
})
