import { describe, it, expect, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { createStore, useStore } from '../composables/useStore.js'
import PrintWorkspace from '../components/PrintWorkspace.vue'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  }
}

// Fills `store` with `count` labels in the library and ticks them all
const tickLabels = (store, count) => {
  store.labels.value = []
  for (let i = 0; i < count; i++) store.addLabel({ text: `L${i}` })
  store.selectedPrintIds.value = store.printChecklistItems.value.map(item => item.id)
}

// A4 with 14 mm labels: 14 × 20 = 280 places
describe('a sheet that gets smaller', () => {
  let store

  beforeEach(async () => {
    store = createStore({ storage: createMemoryStorage(), lifecycleTarget: null })
    tickLabels(store, 3)
    await nextTick()
  })

  it('moves the labels of the rows that are gone to free places', async () => {
    const last = store.printGrid.value.length - 1
    const id = store.printGrid.value[0]
    store.printGrid.value = store.printGrid.value.map((v, i) => (i === 0 ? null : i === last ? id : v))

    store.printFormat.value = 'A4-L' // 20 × 14 = 280 places, same count
    store.printOffsetY.value = 8 // 13 rows: the last row is gone
    await nextTick()

    expect(store.totalPrintSlots.value).toBe(20 * 13)
    expect(store.printGrid.value).toContain(id)
    expect(store.unplacedPrintCount.value).toBe(0)
  })

  it('counts the ticked labels that have no place left', async () => {
    store.labelWidth.value = 100
    store.labelHeight.value = 140 // A4: 2 × 2 places
    tickLabels(store, 6)
    await nextTick()
    expect(store.unplacedPrintCount.value).toBe(2)

    store.printFormat.value = 'A4-L' // 2 × 1 places
    await nextTick()
    expect(store.unplacedPrintCount.value).toBe(4)
  })

  it('keeps each entry on one place only', async () => {
    const [a] = store.printGrid.value.filter(Boolean)
    store.printGrid.value = [a, a, ...store.printGrid.value.slice(2)]
    store.syncPrintGrid()
    expect(store.printGrid.value.filter(id => id === a)).toHaveLength(1)
  })
})

describe('PrintWorkspace.vue warning about labels that don\'t fit', () => {
  it('says how many ticked labels are not printed', async () => {
    const store = useStore()
    store.printFormat.value = 'A4'
    store.printOffsetY.value = 0
    store.labelWidth.value = 100
    store.labelHeight.value = 140 // 2 × 2 places
    tickLabels(store, 5)
    store.previewMode.value = true
    const wrapper = mount(PrintWorkspace)
    await nextTick()

    expect(wrapper.find('.print-overflow-warning').text()).toContain("1 ticked label doesn't fit on the sheet")

    store.selectedPrintIds.value = store.selectedPrintIds.value.slice(0, 4)
    await nextTick()
    expect(wrapper.find('.print-overflow-warning').exists()).toBe(false)

    store.previewMode.value = false
    store.labelWidth.value = 14
    store.labelHeight.value = 14
    wrapper.unmount()
  })
})
