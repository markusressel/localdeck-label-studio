import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useStore } from '../composables/useStore.js'
import { usePrintCanvas } from '../composables/usePrintCanvas.js'

// Opening the print view with nothing ticked ticks the keys of the shown deck
describe('opening the print view', () => {
  it('ticks only the keys of the shown deck, also if another deck id starts with its id', async () => {
    const store = useStore()
    store.loadStateFromObject({
      version: 3,
      decks: [
        { id: 'ab', name: 'Hall', width: 6, height: 4, slots: { 0: 'x' } },
        { id: 'abc', name: 'Office', width: 6, height: 4, slots: { 0: 'y' } },
      ],
      activeDeckId: 'ab',
      labels: [{ id: 'x' }, { id: 'y' }],
      selectedPrintIds: [],
    })
    store.selectedPrintIds.value = []
    const wrapper = mount(
      defineComponent({
        setup() {
          usePrintCanvas({ previewContentRef: ref(null), paperSheetRef: ref(null) })
          return () => h('div')
        },
      }),
    )

    store.previewMode.value = true
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual(['deck-ab-slot-0'])

    store.previewMode.value = false
    wrapper.unmount()
  })
})
