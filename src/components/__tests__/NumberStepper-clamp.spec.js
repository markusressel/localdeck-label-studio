import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import NumberStepper from '../NumberStepper.vue'

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])

describe('NumberStepper.vue clamping', () => {
  it('does not emit a typed value below min while typing, and clamps it on blur', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 14, min: 1, max: 100, step: 0.1 } })
    const input = wrapper.find('input')
    await input.setValue('0')
    expect(emitted(wrapper)).toEqual([])
    await input.trigger('blur')
    expect(emitted(wrapper)).toEqual([1])
  })

  it('does not emit a typed value above max while typing, and clamps it on blur', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 4, min: 1, max: 24 } })
    const input = wrapper.find('input')
    await input.setValue('99')
    expect(emitted(wrapper)).toEqual([])
    await input.trigger('blur')
    expect(emitted(wrapper)).toEqual([24])
  })

  it('emits a typed value inside the range right away', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 14, min: 1, max: 100, step: 0.1 } })
    await wrapper.find('input').setValue('12.5')
    expect(emitted(wrapper)).toEqual([12.5])
  })

  it('restores the previous value when the field is emptied and no defaultVal is passed', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 14, min: 1, max: 100, step: 0.1 } })
    const input = wrapper.find('input')
    await input.setValue('')
    await input.trigger('blur')
    expect(emitted(wrapper)).not.toContain(24)
    expect(input.element.value).toBe('14')
  })

  it('emits the explicit defaultVal when the field is emptied', async () => {
    const wrapper = mount(NumberStepper, {
      props: { modelValue: 5, min: 0, max: 50, defaultVal: 0 },
    })
    const input = wrapper.find('input')
    await input.setValue('')
    await input.trigger('blur')
    expect(emitted(wrapper)).toEqual([0])
  })

  it('shows the defaultVal and steps from it when the value is unset (inherited override)', async () => {
    const wrapper = mount(NumberStepper, {
      props: { modelValue: null, min: 6, max: 32, defaultVal: 10 },
    })
    expect(wrapper.find('input').element.value).toBe('10')
    await wrapper.findAll('button')[0].trigger('click')
    expect(emitted(wrapper)).toEqual([11])
  })
})
