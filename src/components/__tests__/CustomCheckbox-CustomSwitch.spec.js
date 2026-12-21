import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CustomCheckbox from '../CustomCheckbox.vue'
import CustomSwitch from '../CustomSwitch.vue'

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])

describe('CustomCheckbox.vue', () => {
  it('is a focusable checkbox that tells its state', async () => {
    const wrapper = mount(CustomCheckbox, { props: { modelValue: false } })
    expect(wrapper.attributes('role')).toBe('checkbox')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes('aria-checked')).toBe('false')
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.attributes('aria-checked')).toBe('true')
  })

  it('reads as mixed while indeterminate', () => {
    const wrapper = mount(CustomCheckbox, { props: { modelValue: false, indeterminate: true } })
    expect(wrapper.attributes('aria-checked')).toBe('mixed')
  })

  it('toggles with Space and click', async () => {
    const wrapper = mount(CustomCheckbox, { props: { modelValue: false } })
    await wrapper.trigger('keydown', { key: ' ' })
    await wrapper.trigger('click')
    expect(emitted(wrapper)).toEqual([true, false])
  })

  it('adds and removes its value in an array model', async () => {
    const wrapper = mount(CustomCheckbox, { props: { modelValue: ['a'], value: 'b' } })
    await wrapper.trigger('click')
    await wrapper.setProps({ modelValue: ['a', 'b'] })
    await wrapper.trigger('click')
    expect(emitted(wrapper)).toEqual([['a', 'b'], ['a']])
  })
})

describe('CustomSwitch.vue', () => {
  it('is a focusable switch that tells its state', () => {
    const wrapper = mount(CustomSwitch, { props: { modelValue: true } })
    expect(wrapper.attributes('role')).toBe('switch')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes('aria-checked')).toBe('true')
  })

  it('toggles with Space, Enter and click', async () => {
    const wrapper = mount(CustomSwitch, { props: { modelValue: true } })
    await wrapper.trigger('keydown', { key: ' ' })
    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('click')
    expect(emitted(wrapper)).toEqual([false, true, false])
  })
})
