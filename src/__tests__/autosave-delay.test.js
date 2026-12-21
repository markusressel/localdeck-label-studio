import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'
import { AUTOSAVE_DELAY } from '../composables/store/persistence.js'

const createCountingStorage = () => {
  const data = new Map()
  const storage = {
    writes: 0,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      storage.writes++
      data.set(key, String(value))
    },
    removeItem: (key) => data.delete(key),
  }
  return storage
}

// A window stand-in that the test can send pagehide and visibilitychange to
const createFakeWindow = () => {
  const win = new EventTarget()
  win.document = new EventTarget()
  win.document.visibilityState = 'visible'
  return win
}

const savedTexts = (storage) =>
  JSON.parse(storage.getItem('localdeck-labels')).labels.map((l) => l.text)

// Saving writes the whole project, pictures included, so a change must not save
// at once, e.g. on every key press; a scheduled save must not get lost either
describe('autosave', () => {
  let storage, win, store

  beforeEach(() => {
    vi.useFakeTimers()
    storage = createCountingStorage()
    win = createFakeWindow()
    store = createStore({ storage, lifecycleTarget: win })
  })

  afterEach(() => vi.useRealTimers())

  it('saves many quick changes once, after a short delay', async () => {
    const id = store.addLabel({ text: 'K' })
    for (const text of ['Ki', 'Kit', 'Kitc', 'Kitch', 'Kitche', 'Kitchen']) {
      store.updateLabel(id, { text })
      await nextTick()
    }
    expect(storage.writes).toBe(0)

    vi.advanceTimersByTime(AUTOSAVE_DELAY)
    expect(storage.writes).toBe(1)
    expect(savedTexts(storage)).toEqual(['Kitchen'])
  })

  it('keeps saving while changes go on', async () => {
    const id = store.addLabel({ text: '' })
    for (let i = 0; i < 10; i++) {
      store.updateLabel(id, { text: String(i) })
      await nextTick()
      vi.advanceTimersByTime(AUTOSAVE_DELAY / 2)
    }
    expect(storage.writes).toBeGreaterThanOrEqual(4)
  })

  it('saves a scheduled save when the page is closed', async () => {
    store.addLabel({ text: 'Last change' })
    await nextTick()
    win.dispatchEvent(new Event('pagehide'))
    expect(savedTexts(storage)).toEqual(['Last change'])

    vi.advanceTimersByTime(AUTOSAVE_DELAY)
    expect(storage.writes).toBe(1) // not saved twice
  })

  it('saves a scheduled save when the tab is hidden', async () => {
    store.addLabel({ text: 'Hidden' })
    await nextTick()
    win.document.visibilityState = 'hidden'
    win.document.dispatchEvent(new Event('visibilitychange'))
    expect(savedTexts(storage)).toEqual(['Hidden'])
  })

  it('writes nothing on close without a change', () => {
    win.dispatchEvent(new Event('pagehide'))
    win.dispatchEvent(new Event('beforeunload'))
    expect(storage.writes).toBe(0)
  })

  it('saves at once with a delay of 0', async () => {
    const instant = createStore({ storage, saveDelay: 0, lifecycleTarget: null })
    instant.addLabel({ text: 'Now' })
    await nextTick()
    expect(savedTexts(storage)).toEqual(['Now'])
  })
})
