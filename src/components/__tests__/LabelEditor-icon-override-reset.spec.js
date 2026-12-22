import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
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

  // Projects of older versions have such labels
  it('shows the default color and brightness of an override that has none of its own', async () => {
    store.globalIconColor.value = '#ff8800'
    store.globalTextColor.value = '#0088ff'
    store.globalLightBrightness.value = 65
    store.updateLabel(label.id, {
      iconFlatten: true,
      iconColor: null,
      textSize: 12,
      textColor: null,
      lightColor: '#ff0000',
      lightBrightness: null,
    })
    const wrapper = mountEditor()
    await nextTick()
    const shownColor = (name) =>
      wrapper
        .find(`.color-picker-wrapper[aria-label="${name}"]`)
        .element.style.getPropertyValue('--selected-color')

    expect(shownColor('Icon Color')).toBe('#ff8800')
    expect(shownColor('Text Color')).toBe('#0088ff')
    expect(
      wrapper.find('[role="slider"][aria-label="Brightness"]').attributes('aria-valuenow'),
    ).toBe('65')
  })
})
