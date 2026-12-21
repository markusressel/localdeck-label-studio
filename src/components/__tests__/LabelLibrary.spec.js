import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LabelLibrary from '../deckWorkspace/LabelLibrary.vue'

const labels = [
  { id: 'a', text: 'Kitchen', icon: 'mdi:lamp' },
  { id: 'b', text: null, icon: 'mdi:Home' },
  { id: 'c', text: 'Homework', icon: null },
]
const mountLibrary = (props = {}) =>
  mount(LabelLibrary, {
    props: {
      labels,
      idsOnKeys: new Set(),
      preview: { width: 14, height: 14, globals: {} },
      zoom: 2,
      isDragging: false,
      ...props,
    },
  })

describe('LabelLibrary.vue', () => {
  it('searches the text and the icon of the labels, and Escape shows all again', async () => {
    const wrapper = mountLibrary()
    const search = wrapper.find('[aria-label="Search labels"]')
    await search.setValue(' HOME ')
    expect(wrapper.findAll('.grid-item-wrapper')).toHaveLength(2)
    expect(wrapper.text()).not.toContain('Kitchen')
    expect(wrapper.find('.badge').text()).toBe('3 items')
    await search.trigger('keydown', { key: 'Escape' })
    expect(wrapper.findAll('.grid-item-wrapper')).toHaveLength(3)
  })

  it('zooms in steps, within its limits', async () => {
    const wrapper = mountLibrary({ zoom: 5.5 })
    const zoomIn = wrapper.find('[title="Zoom in"]')
    await zoomIn.trigger('click')
    expect(wrapper.emitted('update:zoom')).toEqual([[6]])
    await wrapper.setProps({ zoom: 1 })
    await wrapper.find('[title="Zoom out"]').trigger('click')
    expect(wrapper.find('.zoom-text').text()).toBe('1x')
  })
})
