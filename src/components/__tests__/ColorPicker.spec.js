import { describe, it, expect, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ColorPicker from '../ColorPicker.vue'
import ColorSlider from '../colorPicker/ColorSlider.vue'

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])
const popover = () => document.body.querySelector('.picker-dropdown')
const hexField = () => popover().querySelector('.input-group input')
const channelFields = () => [...popover().querySelectorAll('.rgb-inputs input')].map((i) => i.value)

let wrapper
const openPicker = async (props = {}) => {
  wrapper = mount(ColorPicker, {
    props: { modelValue: '#10b981', ...props },
    attachTo: document.body,
  })
  await wrapper.find('button.color-picker-wrapper').trigger('click')
  await nextTick()
  return wrapper
}

const typeHex = async (text, event = 'change') => {
  const field = hexField()
  field.value = text
  field.dispatchEvent(new Event('input'))
  await nextTick()
  if (event === 'enter') field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
  else field.dispatchEvent(new Event(event))
  await nextTick()
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
})

describe('ColorPicker.vue', () => {
  it('reads a short #RGB color into the right channels', async () => {
    await openPicker()
    await typeHex('#fff')
    expect(emitted(wrapper)).toEqual(['#ffffffff'])
    expect(channelFields()).toEqual(['255', '255', '255', '255'])
  })

  it('reads #RRGGBBAA with its alpha', async () => {
    await openPicker({ modelValue: '#11223380' })
    expect(channelFields()).toEqual(['17', '34', '51', '128'])
    expect(hexField().value).toBe('#11223380')
  })

  it('takes a color typed without # and with spaces', async () => {
    await openPicker()
    await typeHex('  3B82F6 ')
    expect(emitted(wrapper)).toEqual(['#3b82f6ff'])
  })

  it('puts the color back when the typed text is no color', async () => {
    await openPicker()
    await typeHex('#12', 'blur')
    expect(emitted(wrapper)).toEqual([])
    expect(hexField().value).toBe('#10b981ff')
  })

  it('emits once when Enter is followed by the change event', async () => {
    await openPicker()
    await typeHex('#000', 'enter')
    hexField().dispatchEvent(new Event('change'))
    hexField().dispatchEvent(new Event('blur'))
    await nextTick()
    expect(emitted(wrapper)).toEqual(['#000000ff'])
  })

  it('takes "transparent" typed into the field', async () => {
    await openPicker()
    await typeHex('Transparent')
    expect(emitted(wrapper)).toEqual(['transparent'])
  })

  it('draws the brightness bar up to the color at full brightness', async () => {
    // A gray has no saturation: full brightness is white, not the middle gray of hsl(h, 0%, 50%)
    await openPicker({ modelValue: '#808080' })
    const brightness = wrapper.findAllComponents(ColorSlider)[0]
    expect(brightness.props('background')).toBe(
      'linear-gradient(to right, #000000, rgb(255, 255, 255))',
    )
  })

  it('follows a new value from outside while open', async () => {
    await openPicker()
    await wrapper.setProps({ modelValue: '#ff0000' })
    expect(hexField().value).toBe('#ff0000ff')
    expect(channelFields()).toEqual(['255', '0', '0', '255'])
  })

  it('keeps the hue when the brightness goes to black and back', async () => {
    await openPicker({ modelValue: '#ff0000' })
    const brightness = wrapper.findAllComponents(ColorSlider)[0]
    brightness.vm.$emit('update:modelValue', 0)
    await wrapper.setProps({ modelValue: '#000000ff' })
    brightness.vm.$emit('update:modelValue', 1)
    expect(emitted(wrapper)).toEqual(['#000000ff', '#ff0000ff'])
  })

  it('marks the preset of the current color also when it is written as #rrggbbaa', async () => {
    await openPicker({ modelValue: '#ef4444ff' })
    const active = popover().querySelector('.swatch.is-active')
    expect(active.getAttribute('title')).toBe('#ef4444')
  })

  it('closes on Escape and gives the focus back to the swatch', async () => {
    await openPicker()
    expect(document.activeElement).toBe(popover())
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('button.color-picker-wrapper').attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(wrapper.find('button.color-picker-wrapper').element)
  })

  it('closes on a press outside, but not on one inside', async () => {
    await openPicker()
    popover()
      .querySelector('.swatch')
      .dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false')
  })

  it('removes its window listeners when it is removed while open', async () => {
    await openPicker()
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    wrapper.unmount()
    wrapper = null
    expect(removeSpy.mock.calls.map((c) => c[0])).toEqual(
      expect.arrayContaining(['scroll', 'resize']),
    )
    removeSpy.mockRestore()
  })
})
