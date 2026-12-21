import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

// The part of DataTransfer the app uses; jsdom has none
const createDataTransfer = (data = {}) => ({
  effectAllowed: '',
  setData: (type, value) => {
    data[type] = value
  },
  getData: (type) => data[type] ?? '',
})

describe('DeckWorkspace.vue drag and drop', () => {
  let store
  let wrapper
  let a, b

  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    store = useStore()
    store.labels.value = []
    a = store.addLabel({ text: 'A' })
    b = store.addLabel({ text: 'B' })
    store.activeDeck.value.width = 6
    store.activeDeck.value.height = 4
    store.activeDeck.value.slots = { 0: b }
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
  })

  afterEach(() => {
    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  const key = (index) => wrapper.findAll('.device-slot')[index]
  const tile = (index) => wrapper.findAll('.grid-item-wrapper')[index]
  const drag = async (from, to) => {
    const dataTransfer = createDataTransfer()
    await from.trigger('dragstart', { dataTransfer })
    await to.trigger('dragenter', { dataTransfer })
    await to.trigger('drop', { dataTransfer })
    await from.trigger('dragend', { dataTransfer })
  }

  it('stamps a label of the library onto a key', async () => {
    await drag(tile(0), key(1))
    expect(store.labels.value).toHaveLength(2)
    expect(store.activeDeck.value.slots).toEqual({ 0: b, 1: a })
  })

  it('moves a label from one key to another', async () => {
    await drag(key(0), key(3))
    expect(store.labels.value).toHaveLength(2)
    expect(store.activeDeck.value.slots).toEqual({ 3: b })
  })

  it('swaps the labels of two keys', async () => {
    store.placeLabelInSlot(a, 1)
    await nextTick()
    await drag(key(0), key(1))
    expect(store.activeDeck.value.slots).toEqual({ 0: a, 1: b })
  })

  it('reorders the library', async () => {
    await drag(tile(1), tile(0))
    expect(store.labels.value.map((l) => l.id)).toEqual([b, a])
  })

  it('ignores a drop on a key that comes neither from the library nor from a key', async () => {
    const dataTransfer = createDataTransfer({ 'text/plain': a })
    await key(0).trigger('drop', { dataTransfer })
    expect(store.activeDeck.value.slots).toEqual({ 0: b })
  })

  it('does not drag an empty key', async () => {
    expect(key(1).attributes('draggable')).toBe('false')
    await key(1).trigger('dragstart', { dataTransfer: createDataTransfer() })
    expect(store.isDragging.value).toBe(false)
  })

  it('tells the app about the drag, and highlights nothing after a cancelled one', async () => {
    const dataTransfer = createDataTransfer()
    await tile(0).trigger('dragstart', { dataTransfer })
    expect(store.isDragging.value).toBe(true)
    expect(dataTransfer.effectAllowed).toBe('move')
    await key(2).trigger('dragenter', { dataTransfer })
    expect(key(2).classes()).toContain('is-drag-over')
    await tile(0).trigger('dragend', { dataTransfer })
    expect(store.isDragging.value).toBe(false)
    expect(wrapper.find('.is-drag-over').exists()).toBe(false)
  })
})
