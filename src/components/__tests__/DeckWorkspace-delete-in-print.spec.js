import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('DeckWorkspace.vue Delete key', () => {
  let store
  let wrapper
  let labelId

  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    store = useStore()
    store.previewMode.value = false
    labelId = store.addLabel({ text: 'Lamp' })
    store.activeDeck.value.slots = { 0: labelId }
    store.selectedId.value = labelId
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
  })

  afterEach(() => {
    wrapper.unmount()
    store.previewMode.value = false
    vi.unstubAllGlobals()
  })

  const press = (key) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

  it('removes the selected label from its key while the deck is shown', () => {
    press('Delete')
    expect(store.activeDeck.value.slots[0]).toBeUndefined()
  })

  it('does nothing while the print view is open', () => {
    store.previewMode.value = true
    press('Delete')
    press('Backspace')
    expect(store.activeDeck.value.slots[0]).toBe(labelId)
  })
})
