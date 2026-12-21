import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CustomSlider from '../CustomSlider.vue'

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])

// The track is 100px wide from x = 0, so clientX is the percentage of the range
const mountSlider = (props) => {
  const wrapper = mount(CustomSlider, { props, attachTo: document.body })
  vi.spyOn(wrapper.element, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width: 100,
    top: 0,
    height: 34,
    right: 100,
    bottom: 34,
  })
  return wrapper
}

describe('CustomSlider.vue', () => {
  it('emits values of decimal steps without floating-point noise', async () => {
    const wrapper = mountSlider({ modelValue: 0, min: 0, max: 1, step: 0.1 })
    await wrapper.trigger('mousedown', { button: 0, clientX: 30 })
    expect(emitted(wrapper)).toEqual([0.3])
    document.dispatchEvent(new MouseEvent('mouseup'))
    wrapper.unmount()
  })

  it('counts the steps from min', async () => {
    const wrapper = mountSlider({ modelValue: 1, min: 1, max: 7, step: 2 })
    // 40% of 1..7 is 3.4, the nearest step from 1 is 3 (not 4, a multiple of 2)
    await wrapper.trigger('mousedown', { button: 0, clientX: 40 })
    expect(emitted(wrapper)).toEqual([3])
    document.dispatchEvent(new MouseEvent('mouseup'))
    wrapper.unmount()
  })

  it('shows as many decimals as the step has', () => {
    const wrapper = mount(CustomSlider, {
      props: { modelValue: 0.05, min: 0, max: 1, step: 0.05, showValue: true },
    })
    expect(wrapper.find('.slider-text').text()).toBe('0.05%')
  })

  it('shows min instead of crashing while the value is unset', () => {
    const wrapper = mount(CustomSlider, {
      props: { modelValue: null, min: 0, max: 100, showValue: true },
    })
    expect(wrapper.find('.slider-text').text()).toBe('0%')
  })

  it('is a focusable slider for screen readers', () => {
    const wrapper = mount(CustomSlider, { props: { modelValue: 40, min: 0, max: 200 } })
    expect(wrapper.attributes('role')).toBe('slider')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes('aria-valuenow')).toBe('40')
    expect(wrapper.attributes('aria-valuemin')).toBe('0')
    expect(wrapper.attributes('aria-valuemax')).toBe('200')
  })

  it('moves with the arrow, page, Home and End keys and stays in its range', async () => {
    const wrapper = mount(CustomSlider, { props: { modelValue: 1, min: 1, max: 6, step: 0.5 } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    await wrapper.trigger('keydown', { key: 'End' })
    await wrapper.trigger('keydown', { key: 'PageUp' })
    expect(emitted(wrapper)).toEqual([1.5, 1, 6])
  })

  it('removes its drag listeners when it is removed during a drag', async () => {
    const wrapper = mountSlider({ modelValue: 0, min: 0, max: 100 })
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    await wrapper.trigger('mousedown', { button: 0, clientX: 10 })
    wrapper.unmount()
    const removed = removeSpy.mock.calls.map((c) => c[0])
    expect(removed).toEqual(
      expect.arrayContaining(['mousemove', 'mouseup', 'touchmove', 'touchend']),
    )
    removeSpy.mockRestore()
  })

  it('ignores the right mouse button', async () => {
    const wrapper = mountSlider({ modelValue: 0, min: 0, max: 100 })
    await wrapper.trigger('mousedown', { button: 2, clientX: 50 })
    expect(emitted(wrapper)).toEqual([])
    wrapper.unmount()
  })
})
