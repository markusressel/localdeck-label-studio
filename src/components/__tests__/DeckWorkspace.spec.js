import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('DeckWorkspace.vue', () => {
  let store
  let wrapper

  beforeEach(() => {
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
    store.activeDeck.value.width = 6
    store.activeDeck.value.height = 4
    store.activeDeck.value.slots = {}
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.unstubAllGlobals()
  })

  const keys = () => wrapper.findAll('.device-slot')
  const libraryTile = (text) =>
    wrapper.findAll('.grid-item-wrapper').find((w) => w.text().includes(text))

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

  it('puts a new label on an empty key with a click, and selects it', async () => {
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
    await keys()[7].trigger('click')
    expect(store.labels.value).toHaveLength(1)
    expect(store.getLabelAtSlot(7).id).toBe(store.selectedId.value)
    expect(keys()[7].classes()).toContain('is-selected')

    await keys()[7].trigger('click')
    expect(store.labels.value).toHaveLength(1)
  })

  it('adds a label to the library, selects it, and ends a search that would hide it', async () => {
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await wrapper.find('[aria-label="Search labels"]').setValue('xyz')
    await wrapper.find('[title="Add new label to library"]').trigger('click')
    expect(libraryTile('New Label').classes()).toContain('is-selected')
    expect(store.activeDeck.value.slots).toEqual({})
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

describe('DeckWorkspace.vue deck dialogs', () => {
  let store
  let wrapper

  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    store = useStore()
    store.decks.value = [{ id: 'default', name: 'Main Deck', width: 6, height: 4, slots: {} }]
    store.activeDeckId.value = 'default'
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    await nextTick()
  })

  afterEach(() => {
    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  const dialog = () => document.querySelector('[role="dialog"]')
  const dialogInput = () => dialog().querySelector('input')
  const dialogButton = (text) =>
    [...dialog().querySelectorAll('button')].find((b) => b.textContent.trim() === text)
  const type = async (value) => {
    dialogInput().value = value
    dialogInput().dispatchEvent(new Event('input'))
    await nextTick()
  }

  it('adds a deck with the name typed into the dialog', async () => {
    await wrapper.find('[title="Add New Deck"]').trigger('click')
    expect(dialogInput().value).toBe('New Deck')
    await type(' Kitchen ')
    dialogButton('Add').click()
    await nextTick()
    expect(dialog()).toBeNull()
    expect(store.activeDeck.value.name).toBe('Kitchen')
  })

  it('renames the deck, and allows no blank name', async () => {
    await wrapper.find('[title="Rename Deck"]').trigger('click')
    expect(dialogInput().value).toBe('Main Deck')
    await type('   ')
    expect(dialogButton('Rename').disabled).toBe(true)
    await type('Hall')
    dialogInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(store.activeDeck.value.name).toBe('Hall')
  })

  it('deletes the deck only after the question, and Esc keeps it', async () => {
    store.addDeck('Second')
    await nextTick()
    await wrapper.find('[title="Delete Deck"]').trigger('click')
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(dialog()).toBeNull()
    expect(store.decks.value).toHaveLength(2)

    await wrapper.find('[title="Delete Deck"]').trigger('click')
    expect(dialog().textContent).toContain('Second')
    dialogButton('Delete').click()
    await nextTick()
    expect(store.decks.value.map((d) => d.name)).toEqual(['Main Deck'])
  })
})
