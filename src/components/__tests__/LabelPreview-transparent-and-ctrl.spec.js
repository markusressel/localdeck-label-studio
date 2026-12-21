import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import LabelPreview from '../LabelPreview.vue'

const globals = {
  lightColor: '#ff0000',
  lightBrightness: 80,
  textSize: 10,
  textColor: '#000000',
  iconSize: 24,
  iconColor: '#000000',
  backgroundColor: '#000000',
}

const mountPreview = (label, printMode = false) =>
  mount(LabelPreview, {
    props: { label: { id: 'l1', ...label }, width: 14, height: 14, globals, printMode },
    attachTo: document.body,
  })

describe('LabelPreview.vue transparent colors', () => {
  let wrapper
  afterEach(() => wrapper?.unmount())

  // mix-blend-mode has no "destination-out": browsers dropped it and drew the text black
  for (const printMode of [false, true]) {
    it(`draws a transparent text and icon unprinted (white)${printMode ? ' in print mode' : ''}`, () => {
      wrapper = mountPreview(
        { text: 'Lamp', icon: 'mdi:home', textColor: '#00000000', iconColor: 'transparent' },
        printMode,
      )
      const text = wrapper.find('.label-text').element.style
      const icon = wrapper.find('.label-icon-container').element.style
      expect(text.color).toBe('rgb(255, 255, 255)')
      expect(icon.color).toBe('rgb(255, 255, 255)')
      expect(text.mixBlendMode).toBe('')
      expect(icon.mixBlendMode).toBe('')
    })
  }

  it('keeps other colors', () => {
    wrapper = mountPreview({ text: 'Lamp', textColor: '#ff000080' })
    expect(wrapper.find('.label-text').element.style.color).toBe('rgba(255, 0, 0, 0.5)')
  })
})

describe('LabelPreview.vue Ctrl key', () => {
  const wrappers = []
  afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount())
    vi.restoreAllMocks()
  })

  it('shares one keydown listener between all previews', () => {
    const add = vi.spyOn(window, 'addEventListener')
    for (let i = 0; i < 5; i++) wrappers.push(mountPreview({ text: 'Lamp' }))
    expect(add.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(1)
  })

  it('marks the content movable while Ctrl is held, and not after the window lost the focus', async () => {
    wrappers.push(mountPreview({ text: 'Lamp' }))
    const text = () => wrappers[0].find('.label-text')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Control', ctrlKey: true }))
    await nextTick()
    expect(text().classes()).toContain('is-draggable')
    window.dispatchEvent(new Event('blur'))
    await nextTick()
    expect(text().classes()).not.toContain('is-draggable')
  })

  it('removes the listener with the last preview', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    wrappers.push(mountPreview({ text: 'A' }), mountPreview({ text: 'B' }))
    wrappers.shift().unmount()
    expect(remove.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(0)
    wrappers.shift().unmount()
    expect(remove.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(1)
  })
})
