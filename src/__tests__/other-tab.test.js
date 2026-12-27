import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'

const KEY = 'localdeck-labels'

// Two tabs of the app: a save in one reaches the other one as a storage event, as in a browser
const openTabs = () => {
  const data = new Map()
  const windows = [new EventTarget(), new EventTarget()]
  const setItem = vi.fn((from, key, newValue) => {
    if (data.get(key) === newValue) return
    data.set(key, newValue)
    const event = Object.assign(new Event('storage'), { key, newValue })
    windows.filter((w) => w !== from).forEach((w) => w.dispatchEvent(event))
  })
  const stores = windows.map((lifecycleTarget) =>
    createStore({
      storage: {
        getItem: (key) => data.get(key) ?? null,
        setItem: setItem.bind(null, lifecycleTarget),
      },
      lifecycleTarget,
    }),
  )
  return { stores, windows, setItem, data }
}

describe('the project in two tabs', () => {
  let tabs, first, second
  const settle = () => vi.advanceTimersByTimeAsync(5000)
  const texts = (store) => store.labels.value.map((l) => l.text)

  beforeEach(async () => {
    vi.useFakeTimers()
    tabs = openTabs()
    ;[first, second] = tabs.stores
    first.addLabel({ text: 'Lamp' }, 0)
    await settle()
    first.changedInOtherTab.value = false
    second.changedInOtherTab.value = false
  })
  afterEach(() => vi.useRealTimers())

  it('keeps the changes of both tabs', async () => {
    first.updateLabel(first.labels.value[0].id, { text: 'Light' })
    await settle()
    expect(texts(second)).toEqual(['Light'])
    expect(second.changedInOtherTab.value).toBe(true)
    expect(first.changedInOtherTab.value).toBe(false)

    second.addLabel({ text: 'Fan' })
    await settle()
    expect(texts(first)).toEqual(['Light', 'Fan'])
  })

  it('saves a change once, without an exchange between the tabs', async () => {
    tabs.setItem.mockClear()
    first.addLabel({ text: 'Fan' })
    await settle()
    expect(tabs.setItem).toHaveBeenCalledTimes(1)
  })

  it('leaves the view of the other tab alone, and tells nothing about it', async () => {
    first.zoomLevel.value = 5
    first.selectedId.value = first.labels.value[0].id
    await settle()
    expect(second.zoomLevel.value).toBe(2)
    expect(second.selectedId.value).toBeNull()
    expect(second.changedInOtherTab.value).toBe(false)
  })

  it('brings back with undo what the other tab replaced at the same moment', async () => {
    second.updateLabel(second.labels.value[0].id, { text: 'Mine' })
    await nextTick()
    first.updateLabel(first.labels.value[0].id, { text: 'Theirs' })
    first.saveState()
    await settle()
    expect(texts(second)).toEqual(['Theirs'])
    second.undo()
    expect(texts(second)).toEqual(['Mine'])
    await settle()
    expect(texts(first)).toEqual(['Mine'])
  })

  it('keeps the project when the other tab saved something unreadable', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    tabs.windows[1].dispatchEvent(
      Object.assign(new Event('storage'), { key: KEY, newValue: '{broken' }),
    )
    expect(texts(second)).toEqual(['Lamp'])
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })

  it('catches up when the browser brings the page back', async () => {
    const project = JSON.parse(tabs.data.get(KEY))
    project.labels[0].text = 'Later'
    tabs.data.set(KEY, JSON.stringify(project))
    tabs.windows[1].dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }))
    expect(texts(second)).toEqual(['Later'])
  })
})
