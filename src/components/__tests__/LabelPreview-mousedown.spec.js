import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import LabelPreview from '../LabelPreview.vue'

describe('LabelPreview.vue mousedown on the icon and the text', () => {
  let wrapper
  afterEach(() => wrapper?.unmount())

  // The print sheet listens for mousedown on an ancestor (box select, pan); see printWorkspace/PrintSheet.vue
  const mountInSheet = (onSheetMouseDown) => {
    wrapper = mount(
      {
        render: () =>
          h('div', { class: 'sheet', onMousedown: onSheetMouseDown }, [
            h(LabelPreview, {
              label: { id: 'l1', text: 'Lamp', icon: 'mdi:home' },
              width: 14,
              height: 14,
              scale: 1,
              material: 'transparent',
              globals: {
                lightColor: '#ff0000',
                lightBrightness: 80,
                textSize: 10,
                textColor: '#000000',
                iconSize: 24,
                iconColor: '#000000',
              },
              printMode: true,
              darkRoom: false,
            }),
          ]),
      },
      { attachTo: document.body },
    )
  }

  for (const selector of ['.label-text', '.label-icon-container']) {
    it(`lets a plain mousedown on ${selector} reach the print sheet`, async () => {
      const onSheet = vi.fn()
      mountInSheet(onSheet)
      await wrapper.find(selector).trigger('mousedown', { button: 0, shiftKey: true })
      await wrapper.find(selector).trigger('mousedown', { button: 1 })
      expect(onSheet).toHaveBeenCalledTimes(2)
    })

    it(`keeps a Ctrl mousedown on ${selector} (moving the content) away from the print sheet`, async () => {
      const onSheet = vi.fn()
      mountInSheet(onSheet)
      await wrapper.find(selector).trigger('mousedown', { button: 0, ctrlKey: true })
      await wrapper.find(selector).trigger('mousedown', { button: 0, metaKey: true })
      expect(onSheet).not.toHaveBeenCalled()
      window.dispatchEvent(new MouseEvent('mouseup'))
    })
  }
})
