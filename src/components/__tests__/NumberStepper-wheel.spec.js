import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import NumberStepper from '../NumberStepper.vue'

describe('NumberStepper.vue mouse wheel', () => {
  let wrapper
  afterEach(() => wrapper.unmount())

  const turnWheel = (deltaY) => {
    const event = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true })
    wrapper.find('input').element.dispatchEvent(event)
    return event
  }

  it('leaves the number alone and scrolls the page while the field has no focus', () => {
    wrapper = mount(NumberStepper, { props: { modelValue: 5 }, attachTo: document.body })
    expect(turnWheel(-100).defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('steps the number while the field has the focus', () => {
    wrapper = mount(NumberStepper, { props: { modelValue: 5 }, attachTo: document.body })
    wrapper.find('input').element.focus()
    expect(turnWheel(-100).defaultPrevented).toBe(true)
    turnWheel(100)
    expect(wrapper.emitted('update:modelValue').map(([value]) => value)).toEqual([6, 5])
  })
})
