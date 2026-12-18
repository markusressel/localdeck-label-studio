import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('DeckWorkspace.vue', () => {
  let store
  let wrapper

  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    store = useStore()
    store.previewMode.value = false
    store.labels.value = []
    store.activeDeck.value.width = 6
    store.activeDeck.value.height = 4
    store.activeDeck.value.slots = {}
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.unstubAllGlobals()
  })

  const keys = () => wrapper.findAll('.device-slot')
  const libraryTile = (text) => wrapper.findAll('.grid-item-wrapper').find(w => w.text().includes(text))

  it('shows one key per slot with its label and key number', async () => {
    const lamp = store.addLabel({ text: 'Lamp' })
    store.activeDeck.value.slots = { 0: lamp }
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
    expect(keys()).toHaveLength(24)
    expect(keys()[0].text()).toContain('Lamp')
    // Key numbers count from the bottom left: the top left key of a 6x4 deck is 19
    expect(keys()[0].find('.slot-hardware-index').text()).toBe('19')
    expect(keys()[1].classes()).toContain('empty-slot')
  })

  it('marks library labels on a visible key, not those only on a hidden key', async () => {
    const shown = store.addLabel({ text: 'Shown' })
    const hidden = store.addLabel({ text: 'Hidden' })
    store.activeDeck.value.slots = { 3: shown, 30: hidden }
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
    expect(libraryTile('Shown').classes()).toContain('is-in-preview')
    expect(libraryTile('Hidden').classes()).not.toContain('is-in-preview')
  })

  it('keeps the highlight of the key entered when leaving the previous one', async () => {
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
    await keys()[0].trigger('dragenter')
    // Browsers fire dragenter on the next key before dragleave on the last one
    await keys()[1].trigger('dragenter')
    await keys()[0].trigger('dragleave')
    expect(keys()[1].classes()).toContain('is-drag-over')
    await keys()[1].trigger('dragleave')
    expect(keys()[1].classes()).not.toContain('is-drag-over')
  })
})
