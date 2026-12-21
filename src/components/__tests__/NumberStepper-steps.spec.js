import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import NumberStepper from '../NumberStepper.vue'

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])

describe('NumberStepper.vue steps', () => {
  it('steps by decimal steps without floating-point noise', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 0.2, min: 0, max: 2, step: 0.1 } })
    await wrapper.findAll('button')[0].trigger('click')
    expect(emitted(wrapper)).toEqual([0.3])
  })

  it('steps by 0.05 to exact values and stops at min', async () => {
    const wrapper = mount(NumberStepper, {
      props: { modelValue: 1.1, min: 1.05, max: 2, step: 0.05 },
    })
    await wrapper.findAll('button')[1].trigger('click')
    await wrapper.setProps({ modelValue: 1.05 })
    await wrapper.findAll('button')[1].trigger('click')
    expect(emitted(wrapper)).toEqual([1.05])
  })

  it('gives the input the range and step, so its arrow keys step like the buttons', () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 1, min: 0, max: 2, step: 0.05 } })
    const input = wrapper.find('input')
    expect(input.attributes('min')).toBe('0')
    expect(input.attributes('max')).toBe('2')
    expect(input.attributes('step')).toBe('0.05')
  })

  it('does not emit when the field is left unchanged', async () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 14, min: 1, max: 100 } })
    await wrapper.find('input').trigger('blur')
    expect(emitted(wrapper)).toEqual([])
  })

  it('labels its icon buttons for screen readers', () => {
    const wrapper = mount(NumberStepper, { props: { modelValue: 1 } })
    const labels = wrapper.findAll('button').map((b) => b.attributes('aria-label'))
    expect(labels).toEqual(['Increase', 'Decrease'])
  })

  it('names its field, not the element around it, with aria-label', () => {
    const wrapper = mount(NumberStepper, {
      props: { modelValue: 1 },
      attrs: { 'aria-label': 'Width (mm)' },
    })
    expect(wrapper.find('input').attributes('aria-label')).toBe('Width (mm)')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
  })
})
