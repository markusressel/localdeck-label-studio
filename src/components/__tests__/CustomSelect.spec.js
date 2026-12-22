import { describe, it, expect, afterEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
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

// Reka UI moves the focus and listens for clicks outside after a timeout
const settled = async () => {
  await flushPromises()
  await new Promise((resolve) => setTimeout(resolve))
}

// Presses a key where the focus is: on the select, or on an option of the open list
const press = async (key) => {
  const event = new KeyboardEvent('keydown', {
    key,
    code: key === ' ' ? 'Space' : key,
    bubbles: true,
    cancelable: true,
  })
  document.activeElement.dispatchEvent(event)
  await settled()
}

// Opens like the mouse: the list opens on the press
const click = async (wrapper) => {
  const trigger = wrapper.find('button')
  await trigger.trigger('pointerdown', { button: 0 })
  await trigger.trigger('pointerup', { button: 0 })
  await trigger.trigger('click')
  await settled()
}

describe('CustomSelect.vue', () => {
  it('opens a listbox and selects with a click', async () => {
    const wrapper = mountSelect()
    await click(wrapper)
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    const options = document.body.querySelectorAll('[role="option"]')
    expect(options[1].getAttribute('aria-selected')).toBe('true')
    options[2].click()
    await flushPromises()
    expect(emitted(wrapper)).toEqual(['breathing'])
    expect(lists()).toHaveLength(0)
  })

  it('is used with the keyboard: arrows, Enter, Space, Home, End', async () => {
    const wrapper = mountSelect()
    wrapper.find('button').element.focus()
    await press('ArrowDown')
    expect(lists()).toHaveLength(1)
    // Opens on the selected option
    expect(document.activeElement.textContent).toBe('Static')
    await press('ArrowDown')
    await press('Enter')
    expect(emitted(wrapper)).toEqual(['breathing'])

    await press('Enter')
    await press('End')
    await press(' ')
    await press(' ')
    await press('Home')
    await press('Enter')
    expect(emitted(wrapper)).toEqual(['breathing', 'rainbow', null])
  })

  it('jumps to an option by its first letter', async () => {
    const wrapper = mountSelect()
    await click(wrapper)
    await press('r')
    await press('Enter')
    expect(emitted(wrapper)).toEqual(['rainbow'])
  })

  it('closes on Escape without a change', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('button')
    trigger.element.focus()
    await press('Enter')
    expect(lists()).toHaveLength(1)
    await press('Escape')
    expect(lists()).toHaveLength(0)
    expect(emitted(wrapper)).toEqual([])
    expect(document.activeElement).toBe(trigger.element)
  })

  it('closes the open select when another one is opened', async () => {
    const first = mountSelect()
    const second = mountSelect()
    await click(first)
    await click(second)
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
