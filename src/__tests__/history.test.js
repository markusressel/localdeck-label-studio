import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStore } from '../composables/useStore.js'
import { MERGE_DELAY } from '../composables/store/history.js'

const memoryStorage = () => ({ getItem: () => null, setItem: () => {} })

describe('undo and redo', () => {
  let store
  const texts = () => store.labels.value.map((l) => l.text)
  // One action of the user, and the time until the next one
  const act = async (action) => {
    action()
    await nextTick()
    vi.advanceTimersByTime(MERGE_DELAY)
  }

  beforeEach(() => {
    vi.useFakeTimers()
    store = createStore({ storage: memoryStorage() })
    store.addLabel({ text: 'Lamp' }, 0)
    store.addLabel({ text: 'Fan' }, 1)
    store.selectedId.value = store.labels.value[0].id
    store.clearHistory()
  })
  afterEach(() => vi.useRealTimers())

  it('brings a deleted label back: on its key, selected and ticked for printing', async () => {
    const id = store.selectedId.value
    store.tickDeck('default')
    await act(() => store.syncPrintGrid())
    const ticks = [...store.selectedPrintIds.value]
    const places = [...store.printGrid.value]

    await act(store.removeSelected)
    expect(texts()).toEqual(['Fan'])
    expect(store.selectedPrintIds.value).toHaveLength(1)

    store.undo()
    await nextTick()
    expect(texts()).toEqual(['Lamp', 'Fan'])
    expect(store.getLabelAtSlot(0).text).toBe('Lamp')
    expect(store.selectedId.value).toBe(id)
    expect(store.selectedPrintIds.value).toEqual(ticks)
    expect(store.printGrid.value).toEqual(places)

    store.redo()
    await nextTick()
    expect(texts()).toEqual(['Fan'])
    expect(store.canRedo.value).toBe(false)
  })

  it('takes each of two quick deletions back alone', async () => {
    store.removeSelected()
    await nextTick()
    store.removeSelected()
    await nextTick()
    expect(texts()).toEqual([])
    store.undo()
    expect(texts()).toEqual(['Fan'])
    store.undo()
    expect(texts()).toEqual(['Lamp', 'Fan'])
  })

  it('takes a typed word back as a whole, and a word typed later alone', async () => {
    const id = store.selectedId.value
    for (const text of ['L', 'Li', 'Light']) {
      store.updateLabel(id, { text })
      await nextTick()
    }
    vi.advanceTimersByTime(MERGE_DELAY)
    await act(() => store.updateLabel(id, { text: 'Light 2' }))

    store.undo()
    expect(texts()[0]).toBe('Light')
    store.undo()
    expect(texts()[0]).toBe('Lamp')
    expect(store.canUndo.value).toBe(false)
  })

  it('covers decks and project settings, and goes back to the deck of the change', async () => {
    await act(() => store.addDeck('Second'))
    await act(() => (store.labelMaterial.value = 'thick-paper'))
    expect(store.preview2dTranslucency.value).toBe(0.2)

    store.undo()
    expect(store.labelMaterial.value).toBe('transparent')
    expect(store.preview2dTranslucency.value).toBe(1)
    store.undo()
    expect(store.decks.value).toHaveLength(1)
    expect(store.activeDeckId.value).toBe('default')
    store.redo()
    expect(store.activeDeck.value.name).toBe('Second')
  })

  it('has no step for what is only looked at', async () => {
    await act(() => (store.zoomLevel.value = 4))
    await act(() => (store.selectedId.value = store.labels.value[1].id))
    await act(() => store.tickDeck('default'))
    expect(store.canUndo.value).toBe(false)
  })

  it('keeps what was ticked after the change that is undone', async () => {
    await act(() => store.updateLabel(store.selectedId.value, { text: 'Light' }))
    await act(() => store.tickDeck('default'))
    store.undo()
    await nextTick()
    expect(texts()[0]).toBe('Lamp')
    expect(store.selectedPrintIds.value).toHaveLength(2)
  })

  it('brings the project back that an import replaced', async () => {
    store.syncPrintGrid()
    store.clearHistory()
    const before = store.exportProject()
    const other = JSON.stringify({ version: 3, width: 20, labels: [{ id: 'x', text: 'Other' }] })
    await act(() => store.importProject(other))
    expect(store.labelWidth.value).toBe(20)
    store.undo()
    await nextTick()
    expect(JSON.parse(store.exportProject())).toEqual(JSON.parse(before))
  })

  it('forgets the undone steps after a new change', async () => {
    await act(store.removeSelected)
    store.undo()
    await act(() => store.addLabel({ text: 'New' }))
    store.redo()
    expect(texts()).toEqual(['Lamp', 'Fan', 'New'])
  })
})
