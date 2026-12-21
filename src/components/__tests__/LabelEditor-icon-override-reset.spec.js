import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import LabelEditor from '../LabelEditor.vue'
import { useStore } from '../../composables/useStore.js'

describe('LabelEditor.vue icon override reset', () => {
  let store
  let label

  beforeEach(() => {
    store = useStore()
    store.labels.value = []
    store.globalIconFlatten.value = false
    const id = store.addLabel({ text: 'Lamp', icon: 'mdi:lightbulb' })
    label = store.labels.value.find((l) => l.id === id)
  })

  const mountEditor = () => mount(LabelEditor, { props: { label } })
  const resetButton = (wrapper) => wrapper.find('button[title="Reset Overrides"]')

  it('resets Flatten and the flips with the size and color', async () => {
    store.updateLabel(label.id, {
      iconSize: 30,
      iconColor: '#ff0000',
      iconFlatten: true,
      iconFlipH: true,
      iconFlipV: true,
    })
    const wrapper = mountEditor()

    await resetButton(wrapper).trigger('click')

    expect(label.iconSize).toBeNull()
    expect(label.iconColor).toBeNull()
    expect(label.iconFlatten ?? false).toBe(false)
    expect(!!label.iconFlipH).toBe(false)
    expect(!!label.iconFlipV).toBe(false)
  })

  it('shows the override for a label that is only flipped, so it can be undone', async () => {
    store.updateLabel(label.id, { iconFlipH: true })
    const wrapper = mountEditor()

    expect(wrapper.find('.icon-overrides').exists()).toBe(true)
    await resetButton(wrapper).trigger('click')
    expect(!!label.iconFlipH).toBe(false)
  })
})
