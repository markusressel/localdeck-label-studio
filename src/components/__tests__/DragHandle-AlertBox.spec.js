import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DragHandle from '../DragHandle.vue'
import AlertBox from '../AlertBox.vue'

const props = { label: 'Height', value: 300.4, min: 200, max: 500 }

describe('DragHandle.vue', () => {
  it('gives the page its cursor back when it is removed during a drag', async () => {
    const wrapper = mount(DragHandle, { props })
    await wrapper.trigger('mousedown', { button: 0, clientY: 100 })
    expect(document.body.style.cursor).toBe('row-resize')
    wrapper.unmount()
    expect(document.body.style.cursor).toBe('')
  })

  it('emits the moved distance while dragged', async () => {
    const wrapper = mount(DragHandle, { props })
    await wrapper.trigger('mousedown', { button: 0, clientY: 100 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientY: 130 }))
    window.dispatchEvent(new MouseEvent('mouseup'))
    window.dispatchEvent(new MouseEvent('mousemove', { clientY: 200 }))
    expect(wrapper.emitted('resize')).toEqual([[30]])
    wrapper.unmount()
  })

  it('is a focusable separator moved with the arrow keys', async () => {
    const wrapper = mount(DragHandle, { props })
    expect(wrapper.attributes('role')).toBe('separator')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes()).toMatchObject({
      'aria-label': 'Height',
      'aria-valuenow': '300',
      'aria-valuemin': '200',
      'aria-valuemax': '500',
    })
    await wrapper.trigger('keydown', { key: 'ArrowDown' })
    await wrapper.trigger('keydown', { key: 'ArrowUp' })
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('resize')).toEqual([[10], [-10]])
    expect(wrapper.emitted('reset')).toHaveLength(1)
  })
})

describe('AlertBox.vue', () => {
  it('reads an error out at once and other messages politely', () => {
    expect(mount(AlertBox, { props: { type: 'error' } }).attributes('role')).toBe('alert')
    expect(mount(AlertBox, { props: { type: 'warning' } }).attributes('role')).toBe('status')
  })
})
