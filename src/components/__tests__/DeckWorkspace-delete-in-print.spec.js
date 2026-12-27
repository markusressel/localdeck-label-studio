import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('DeckWorkspace.vue Delete key', () => {
  let store
  let wrapper
  let labelId

  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    store = useStore()
    store.previewMode.value = false
    store.labels.value = []
    labelId = store.addLabel({ text: 'Lamp' })
    store.activeDeck.value.width = 6
    store.activeDeck.value.height = 4
    // The same label on two keys, and on a hidden key of the smaller deck
    store.activeDeck.value.slots = { 0: labelId, 5: labelId, 30: labelId }
    store.selectedId.value = labelId
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
  })

  afterEach(() => {
    wrapper.unmount()
    store.previewMode.value = false
    vi.unstubAllGlobals()
  })

  const press = (key, target = document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  const clickKey = (index) => wrapper.findAll('.device-slot')[index].trigger('click')

  it('empties the key the user clicked, not another key with the same label', async () => {
    await clickKey(5)
    press('Delete')
    expect(store.activeDeck.value.slots).toEqual({ 0: labelId, 30: labelId })
  })

  it('takes one press per key: the next press waits for another click', async () => {
    await clickKey(0)
    press('Backspace')
    press('Backspace')
    expect(store.activeDeck.value.slots).toEqual({ 5: labelId, 30: labelId })
  })

  it('does nothing for a label selected in the library', async () => {
    await wrapper.find('.grid-item-wrapper').trigger('click')
    press('Delete')
    expect(Object.keys(store.activeDeck.value.slots)).toEqual(['0', '5', '30'])
  })

  it('does nothing while a control has the focus', async () => {
    await clickKey(0)
    press('Backspace', wrapper.find('.outline-btn').element)
    const checkbox = document.createElement('div')
    checkbox.setAttribute('tabindex', '0')
    document.body.appendChild(checkbox)
    press('Delete', checkbox)
    checkbox.remove()
    expect(store.activeDeck.value.slots[0]).toBe(labelId)
  })

  it('does nothing while the print view is open', async () => {
    await clickKey(0)
    store.previewMode.value = true
    press('Delete')
    press('Backspace')
    expect(store.activeDeck.value.slots[0]).toBe(labelId)
  })
})
