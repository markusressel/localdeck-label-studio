import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import LabelPreview from '../LabelPreview.vue'

describe('LabelPreview.vue moving the text and the icon with Ctrl + drag', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mount(LabelPreview, {
      props: {
        label: { id: 'l1', text: 'Lamp', icon: 'mdi:home', textOffsetX: 5 },
        width: 14,
        height: 14,
        scale: 2,
        globals: {},
      },
    })
  })
  afterEach(() => wrapper.unmount())

  const press = (selector) =>
    wrapper.find(selector).trigger('mousedown', { ctrlKey: true, clientX: 100, clientY: 100 })
  const moveMouse = async (clientX, clientY) => {
    window.dispatchEvent(new MouseEvent('mousemove', { clientX, clientY }))
    await nextTick()
  }
  const moves = () => wrapper.emitted('moveContent')

  it('emits the new offsets of the dragged part, in the size of the label', async () => {
    await press('.label-text')
    await moveMouse(120, 80)
    expect(moves()).toEqual([['l1', { textOffsetX: 15, textOffsetY: -10 }]])
    window.dispatchEvent(new MouseEvent('mouseup'))
    await press('.label-icon-container')
    await moveMouse(110, 110)
    expect(moves()[1]).toEqual(['l1', { iconOffsetX: 5, iconOffsetY: 5 }])
    window.dispatchEvent(new MouseEvent('mouseup'))
  })

  it('snaps to the center and shows its lines until the release', async () => {
    await press('.label-text')
    const text = wrapper.find('.label-text')
    expect(text.classes()).toEqual(expect.arrayContaining(['is-dragging', 'snapped-y']))
    expect(text.classes()).not.toContain('snapped-x')
    await moveMouse(93, 120) // 1.5 px beside the center
    expect(moves()[0]).toEqual(['l1', { textOffsetX: 0, textOffsetY: 10 }])
    expect(text.classes()).toContain('snapped-x')
    expect(text.classes()).not.toContain('snapped-y')
    window.dispatchEvent(new MouseEvent('mouseup'))
    await nextTick()
    expect(text.classes()).not.toContain('is-dragging')
    await moveMouse(200, 200)
    expect(moves()).toHaveLength(1)
  })

  it('stops when it is removed in the middle of a drag', async () => {
    await press('.label-text')
    wrapper.unmount()
    await moveMouse(120, 80)
    expect(moves()).toBeUndefined()
  })
})
