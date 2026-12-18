import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import IconPicker from '../IconPicker.vue'

const typeInto = async (input, text) => {
  for (let i = 1; i <= text.length; i++) {
    await input.setValue(text.slice(0, i))
    await nextTick()
  }
}

const emittedValues = (wrapper) => (wrapper.emitted('update:modelValue') || []).map(e => e[0])

describe('IconPicker.vue search typing', () => {
  let wrapper

  beforeEach(() => {
    vi.useFakeTimers()
    wrapper = mount(IconPicker, { props: { modelValue: 'mdi:home' }, attachTo: document.body })
  })

  afterEach(() => {
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('does not use a partial search text as the icon', async () => {
    const input = wrapper.find('input')
    await input.setValue('')
    await nextTick()
    await typeInto(input, 'lamp')

    expect(emittedValues(wrapper)).toEqual([''])
  })

  it('keeps the icon when the search is left without a choice', async () => {
    const input = wrapper.find('input')
    await input.setValue('lamp')
    await nextTick()

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()

    expect(emittedValues(wrapper)).toEqual([])
    expect(input.element.value).toBe('mdi:home')
  })

  it('uses a full icon name typed in prefix:name form', async () => {
    await wrapper.find('input').setValue('mdi:lock')
    await nextTick()

    expect(emittedValues(wrapper)).toEqual(['mdi:lock'])
  })

  it('uses a pasted emoji', async () => {
    await wrapper.find('input').setValue('🚀')
    await nextTick()

    expect(emittedValues(wrapper)).toEqual(['🚀'])
  })

  it('turns an emoji short code into the emoji', async () => {
    await wrapper.find('input').setValue(':fire:')
    await nextTick()

    expect(emittedValues(wrapper)).toContain('🔥')
    expect(emittedValues(wrapper)).not.toContain(':fire:')
  })

  it('uses an entry clicked in the list', async () => {
    const input = wrapper.find('input')
    await input.setValue('lamp')
    await nextTick()

    // The list is teleported to <body>
    document.body.querySelector('.icon-cell[title="mdi:lightbulb"]').click()
    await nextTick()

    expect(emittedValues(wrapper)).toEqual(['mdi:lightbulb'])
  })

  it('removes the icon when the field is emptied', async () => {
    await wrapper.find('input').setValue('')
    await nextTick()

    expect(emittedValues(wrapper)).toEqual([''])
  })
})
