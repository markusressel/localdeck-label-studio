import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import CustomSelect from '../CustomSelect.vue'

const OPTIONS = [
  { value: null, label: 'Global Default' },
  { value: 'static', label: 'Static' },
  { value: 'breathing', label: 'Breathing' },
  { value: 'rainbow', label: 'Rainbow' },
]

const emitted = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])
const lists = () => document.body.querySelectorAll('[role="listbox"]')

const wrappers = []
const mountSelect = (props = {}) => {
  const wrapper = mount(CustomSelect, {
    props: { modelValue: 'static', options: OPTIONS, ...props },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach((w) => w.unmount())
})

describe('CustomSelect.vue', () => {
  it('opens a listbox from a button and selects with a click', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('button')
    expect(trigger.attributes('aria-haspopup')).toBe('listbox')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    const options = document.body.querySelectorAll('[role="option"]')
    expect(options[1].getAttribute('aria-selected')).toBe('true')
    options[2].click()
    await nextTick()
    expect(emitted(wrapper)).toEqual(['breathing'])
    expect(lists()).toHaveLength(0)
  })

  it('is used with the keyboard: arrows, Enter, Home, End', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('button')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(lists()).toHaveLength(1)
    // Opens on the selected option
    expect(trigger.attributes('aria-activedescendant')).toBe(
      document.body.querySelectorAll('[role="option"]')[1].id,
    )
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toEqual(['breathing'])

    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    await trigger.trigger('keydown', { key: 'End' })
    await trigger.trigger('keydown', { key: ' ' })
    await trigger.trigger('keydown', { key: ' ' })
    await nextTick()
    await trigger.trigger('keydown', { key: 'Home' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toEqual(['breathing', 'rainbow', null])
  })

  it('jumps to an option by its first letter', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('button')
    await trigger.trigger('click')
    await trigger.trigger('keydown', { key: 'r' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toEqual(['rainbow'])
  })

  it('closes on Escape without a change', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('button')
    trigger.element.focus()
    await trigger.trigger('click')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(lists()).toHaveLength(0)
    expect(emitted(wrapper)).toEqual([])
    expect(document.activeElement).toBe(trigger.element)
  })

  it('closes the open select when another one is opened', async () => {
    const first = mountSelect()
    const second = mountSelect()
    await first.find('button').trigger('click')
    await second.find('button').trigger('pointerdown')
    await second.find('button').trigger('click')
    await nextTick()
    expect(first.find('button').attributes('aria-expanded')).toBe('false')
    expect(second.find('button').attributes('aria-expanded')).toBe('true')
    expect(lists()).toHaveLength(1)
  })

  it('has a name of its own next to the value it shows', () => {
    const wrapper = mountSelect({ ariaLabel: 'Effect' })
    // A button would lose its value to the name, a combobox has both
    const trigger = wrapper.find('[role="combobox"]')
    expect(trigger.attributes('aria-label')).toBe('Effect')
    expect(trigger.text()).toBe('Static')
  })

  it('treats an unset value as the null option', () => {
    const wrapper = mountSelect({ modelValue: undefined })
    expect(wrapper.find('.trigger-label').text()).toBe('Global Default')
  })

  it('shows a value without an option, also 0', () => {
    const wrapper = mountSelect({ modelValue: 0, options: [{ value: 1, label: 'One' }] })
    expect(wrapper.find('.trigger-label').text()).toBe('0')
  })
})
