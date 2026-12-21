import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LabelPreview from '../LabelPreview.vue'

const mountWithText = (text) =>
  mount(LabelPreview, {
    props: {
      label: { id: 'colon-1', text, icon: '' },
      width: 14,
      height: 14,
      globals: {},
    },
  })

describe('LabelPreview.vue text between colons', () => {
  it('keeps text between colons visible', () => {
    expect(mountWithText('Press :foo: now').text()).toContain('Press :foo: now')
    expect(mountWithText('a:zz:c').text()).toContain('a:zz:c')
    expect(mountWithText('12:30:45').text()).toContain('12:30:45')
  })

  it('does not render an unknown <icon> element', () => {
    expect(mountWithText('Press :mdi:home: now').find('icon').exists()).toBe(false)
  })

  it('still turns emoji short codes into emoji', () => {
    expect(mountWithText('Hot :fire:').text()).toContain('Hot 🔥')
  })

  it('shows markup in a label as typed instead of rendering it', () => {
    const wrapper = mountWithText('<b>5 & 6</b> &amp; :fire:')
    expect(wrapper.find('.label-text').element.textContent).toBe('<b>5 & 6</b> &amp; 🔥')
    expect(wrapper.find('b').exists()).toBe(false)
  })
})
