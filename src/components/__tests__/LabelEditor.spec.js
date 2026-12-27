import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import LabelEditor from '../LabelEditor.vue'
import { useStore } from '../../composables/useStore.js'

describe('LabelEditor.vue', () => {
  let store
  let label

  beforeEach(() => {
    store = useStore()
    store.labels.value = []
    const id = store.addLabel({ text: 'Old Text', icon: 'mdi:home' })
    label = store.labels.value.find((l) => l.id === id)
  })

  const mountEditor = () => mount(LabelEditor, { props: { label } })

  it('writes text edits to the store label in place', async () => {
    const wrapper = mountEditor()
    await wrapper.find('textarea').setValue('New Text')
    expect(store.labels.value[0]).toBe(label)
    expect(label.text).toBe('New Text')
  })

  it('puts the cursor into the text of a new label, once, so that typing replaces it', () => {
    store.addLabelToFill()
    label = store.labels.value.at(-1)
    const open = () => {
      const wrapper = mount(LabelEditor, { props: { label }, attachTo: document.body })
      const field = wrapper.find('textarea').element
      const state = [document.activeElement === field, field.selectionEnd - field.selectionStart]
      wrapper.unmount()
      return state
    }
    expect(open()).toEqual([true, 'New Label'.length])
    expect(open()[0]).toBe(false)
  })

  it('resets a moved icon with the Reset Pos button', async () => {
    store.updateLabel(label.id, { iconOffsetX: 3, iconOffsetY: -2 })
    const wrapper = mountEditor()
    await wrapper.find('button[title="Reset icon position"]').trigger('click')
    expect([label.iconOffsetX, label.iconOffsetY]).toEqual([0, 0])
  })

  it('opens the icon override with a button', async () => {
    const wrapper = mountEditor()
    await wrapper.find('button.icon-overrides-enable').trigger('click')
    expect(label.iconSize).toBe(store.globalIconSize.value)
  })

  it('shows an emoji short code as the emoji in the large preview', () => {
    store.updateLabel(label.id, { icon: ':fire:' })
    const wrapper = mountEditor()
    expect(wrapper.find('.emoji-large').text()).toBe('🔥')
  })

  it('applies the black label preset through the store', async () => {
    store.globalTextSize.value = 12
    store.updateLabel(label.id, { backgroundColor: '#ffffff' }) // presets show with the override on
    const wrapper = mountEditor()
    const button = wrapper.findAll('button').find((b) => /black/i.test(b.text()))
    expect(button).toBeDefined()
    await button.trigger('click')
    expect(label.backgroundColor).toBe('#000000')
    expect(label.textColor).toBe('#ffffff')
    expect(label.iconColor).toBe('#ffffff')
    expect(label.textSize).toBe(12)
  })
})
