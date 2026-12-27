import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('the keyboard on the keys and the library', () => {
  const store = useStore()
  let wrapper

  beforeEach(() => {
    store.labels.value = [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: null, icon: 'mdi:ceiling-light' },
    ]
    store.decks.value = [
      { id: 'one', name: 'One', width: 3, height: 1, slots: { 0: 'a', 1: 'b' } },
      { id: 'two', name: 'Two', width: 3, height: 1, slots: {} },
    ]
    store.activeDeckId.value = 'one'
    store.selectedId.value = null
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
  })
  afterEach(() => wrapper.unmount())

  const keyAt = (slot) => wrapper.findAll('.device-slot')[slot]
  const labelAt = (index) => wrapper.findAll('.grid-item-wrapper')[index]
  const press = (tile, key, options = {}) => tile.trigger('keydown', { key, ...options })
  const ctrl = (tile, key) => press(tile, key, { ctrlKey: true })
  const slots = () => ({ ...store.activeDeck.value.slots })

  it('names each key and label for screen readers', () => {
    expect(keyAt(0).attributes('aria-label')).toBe('Key 1: A')
    expect(keyAt(2).attributes('aria-label')).toBe('Key 3: empty')
    expect(labelAt(2).attributes('aria-label')).toBe('ceiling light')
  })

  it('moves a cut label once, then stamps it', async () => {
    await ctrl(keyAt(0), 'x')
    expect(keyAt(0).classes()).toContain('is-cut')
    await ctrl(keyAt(2), 'v')
    expect(slots()).toEqual({ 1: 'b', 2: 'a' })
    await ctrl(keyAt(0), 'v')
    expect(slots()).toEqual({ 0: 'a', 1: 'b', 2: 'a' })
  })

  it('leaves the other deck alone when a label is cut there', async () => {
    await ctrl(keyAt(0), 'x')
    store.activeDeckId.value = 'two'
    await wrapper.vm.$nextTick()
    await ctrl(keyAt(1), 'v')
    expect(slots()).toEqual({ 1: 'a' })
    expect(store.decks.value[0].slots).toEqual({ 0: 'a', 1: 'b' })
  })

  it('puts nothing on a key when the copied label was deleted', async () => {
    await ctrl(labelAt(2), 'c')
    store.labels.value = store.labels.value.slice(0, 2)
    await wrapper.vm.$nextTick()
    await ctrl(keyAt(2), 'v')
    expect(slots()).toEqual({ 0: 'a', 1: 'b' })
    expect(wrapper.find('[role="status"]').text()).toBe('ceiling light copied')
  })

  it('moves a label in the library, and only a cut one', async () => {
    const order = () => store.labels.value.map(({ id }) => id).join('')
    await ctrl(labelAt(2), 'c')
    await ctrl(labelAt(0), 'v')
    expect(order()).toBe('abc')
    await ctrl(labelAt(2), 'x')
    await ctrl(labelAt(0), 'v')
    expect(order()).toBe('cab')
  })

  it('empties the key with the focus, not the selected one, and nothing in the library', async () => {
    await keyAt(0).trigger('click')
    await press(labelAt(1), 'Delete')
    expect(slots()).toEqual({ 0: 'a', 1: 'b' })
    await press(keyAt(1), 'Delete')
    expect(slots()).toEqual({ 0: 'a' })
  })
})
