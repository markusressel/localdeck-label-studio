import { describe, it, expect, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'

// A storage whose setItem throws while `full` is set, like localStorage over its quota
const createFullStorage = () => {
  const data = new Map()
  const storage = {
    full: true,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      if (storage.full) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
      data.set(key, String(value))
    },
    removeItem: (key) => data.delete(key),
  }
  return storage
}

describe('autosave when the storage is full', () => {
  afterEach(() => vi.restoreAllMocks())

  it('keeps working and reports that the project could not be saved', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFullStorage()
    const store = createStore({ storage })
    expect(store.saveFailed.value).toBe(false)

    expect(() => store.saveState()).not.toThrow()
    expect(store.saveFailed.value).toBe(true)

    store.addLabel({ text: 'Big picture' })
    await nextTick()
    store.flushSave()
    expect(store.labels.value.map((l) => l.text)).toEqual(['Big picture'])
    expect(store.saveFailed.value).toBe(true)
  })

  it('clears the warning when a later save succeeds', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFullStorage()
    const store = createStore({ storage })
    store.addLabel({ text: 'First' })
    await nextTick()
    store.flushSave()
    expect(store.saveFailed.value).toBe(true)

    storage.full = false
    store.addLabel({ text: 'Second' })
    await nextTick()
    store.flushSave()
    expect(store.saveFailed.value).toBe(false)
    expect(JSON.parse(storage.getItem('localdeck-labels')).labels.map((l) => l.text)).toEqual([
      'First',
      'Second',
    ])
  })
})

describe('the save warning in the app', () => {
  it('shows while the last save failed, and goes away after a successful one', async () => {
    const { mount } = await import('@vue/test-utils')
    const { useStore } = await import('../composables/useStore.js')
    const { default: App } = await import('../App.vue')
    const wrapper = mount(App, {
      global: { stubs: { DeckWorkspace: true, Sidebar: true, PrintWorkspace: true } },
    })
    const { saveFailed } = useStore()
    await nextTick() // the autosave of the starter labels has run
    expect(wrapper.find('.save-warning').exists()).toBe(false)

    saveFailed.value = true
    await nextTick()
    expect(wrapper.find('.save-warning').text()).toContain('Your changes could not be saved.')

    saveFailed.value = false
    await nextTick()
    expect(wrapper.find('.save-warning').exists()).toBe(false)
    wrapper.unmount()
  })
})
