import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'

const KEY = 'localdeck-labels'
const DAMAGED = '{"labels": [{"id": "a", "text": "Lamp"'
const BACKUP = JSON.stringify({ version: 3, labels: [{ id: 'b', text: 'From the backup' }] })

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(KEY, DAMAGED)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('a store with an unreadable saved project', () => {
  it('leaves the saved data alone until the user decides', async () => {
    const store = createStore({ saveDelay: 0 })
    expect(store.loadState()).toBe(false)
    expect(store.unreadableProject.value).toBe(DAMAGED)

    store.addLabel({ text: 'New' })
    await nextTick()
    store.saveState()
    window.dispatchEvent(new Event('pagehide'))
    expect(localStorage.getItem(KEY)).toBe(DAMAGED)
  })

  it('keeps JSON that holds no project, too', () => {
    localStorage.setItem(KEY, '[1, 2]')
    const store = createStore()
    store.loadState()
    expect(store.unreadableProject.value).toBe('[1, 2]')
  })

  it('saves again once the data is given up', async () => {
    const store = createStore({ saveDelay: 0 })
    store.loadState()
    store.discardUnreadableProject()
    store.addLabel({ text: 'New' })
    await nextTick()
    expect(JSON.parse(localStorage.getItem(KEY)).labels[0].text).toBe('New')
  })

  it('saves again after the import of a backup, but not after a failed import', async () => {
    const store = createStore({ saveDelay: 0 })
    store.loadState()
    expect(() => store.importProject('{}')).toThrow('Not a LocalDeck Label Studio project')
    expect(store.unreadableProject.value).toBe(DAMAGED)

    store.importProject(BACKUP)
    await nextTick()
    expect(store.unreadableProject.value).toBeNull()
    expect(JSON.parse(localStorage.getItem(KEY)).labels[0].text).toBe('From the backup')
  })
})

describe('the app with an unreadable saved project', () => {
  let wrapper
  let store

  // A fresh module, so each test has the shared store of a page that just opened
  beforeEach(async () => {
    vi.resetModules()
    const { default: App } = await import('../App.vue')
    const { useStore } = await import('../composables/useStore.js')
    store = useStore()
    wrapper = mount(App, {
      attachTo: document.body,
      global: { stubs: { DeckWorkspace: true, Sidebar: true, PrintWorkspace: true } },
    })
    await flushPromises()
  })

  afterEach(() => wrapper.unmount())

  const dialog = () => document.querySelector('[role="dialog"]')
  const press = async (text) => {
    const button = [...dialog().querySelectorAll('button')].find((b) =>
      b.textContent.includes(text),
    )
    button.click()
    await flushPromises()
  }
  const chooseFile = async (content) => {
    const input = dialog().querySelector('input[type="file"]')
    Object.defineProperty(input, 'files', {
      value: [{ text: () => Promise.resolve(content) }],
      configurable: true,
    })
    input.dispatchEvent(new Event('change'))
    await flushPromises()
  }

  it('asks what to do, and Escape is no answer', async () => {
    expect(dialog().textContent).toContain("Your saved project can't be read")
    expect(store.labels.value).toEqual([])

    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(dialog().textContent).toContain("Your saved project can't be read")
  })

  it('starts a new project only after a second question', async () => {
    await press('Start a new project')
    expect(dialog().textContent).toContain('Delete the damaged project?')
    await press('Cancel')
    expect(dialog().textContent).toContain("Your saved project can't be read")
    expect(localStorage.getItem(KEY)).toBe(DAMAGED)

    await press('Start a new project')
    await press('Delete and start new')
    expect(dialog()).toBeNull()
    expect(store.labels.value.length).toBeGreaterThan(0)
    expect(store.selectedId.value).toBe(store.labels.value[0].id)
    store.flushSave()
    expect(JSON.parse(localStorage.getItem(KEY)).labels).toHaveLength(store.labels.value.length)
  })

  it('downloads the data as it is, and stays open', async () => {
    let blob
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (value) => {
          blob = value
          return 'blob:test'
        },
        revokeObjectURL: () => {},
      }),
    )
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await press('Download the damaged data')
    expect(click.mock.contexts[0].download).toBe('localdeck_labels_damaged.json')
    expect(blob.size).toBe(DAMAGED.length)
    expect(dialog()).not.toBeNull()
    vi.unstubAllGlobals()
  })

  it('opens a backup, after a file that holds no project', async () => {
    await chooseFile('no project')
    expect(dialog().querySelector('[role="alert"]').textContent).toContain('holds no project')
    expect(localStorage.getItem(KEY)).toBe(DAMAGED)

    await chooseFile(BACKUP)
    expect(dialog()).toBeNull()
    expect(store.labels.value.map((label) => label.text)).toEqual(['From the backup'])
    expect(store.selectedId.value).toBe('b')
  })
})
