import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Sidebar from '../Sidebar.vue'
import { useStore } from '../../composables/useStore.js'

describe('Sidebar.vue', () => {
  let store
  let wrapper
  let resize

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback) {
          resize = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    store = useStore()
    store.labels.value = []
    store.selectedId.value = null
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.unstubAllGlobals()
  })

  const setSidebarHeight = async (height) => {
    Object.defineProperty(wrapper.element, 'clientHeight', { configurable: true, value: height })
    resize()
    await nextTick()
  }

  it('edits the selected label', async () => {
    store.addLabel({ text: 'First' })
    const second = store.addLabel({ text: 'Second' })
    store.selectedId.value = second
    wrapper = mount(Sidebar)
    await nextTick()
    expect(wrapper.find('.detail-panel textarea').element.value).toBe('Second')
  })

  it('shows the empty state without a selected label', () => {
    wrapper = mount(Sidebar)
    expect(wrapper.find('.empty-state').exists()).toBe(true)
  })

  const settingsButton = () => wrapper.find('.fold-btn')
  const showsSettings = () =>
    wrapper.find('.project-settings').element.closest('.panel-content').style.display !== 'none'

  it('folds Project Settings while a label is edited, until the user opens them', async () => {
    wrapper = mount(Sidebar)
    expect(showsSettings()).toBe(true)
    expect(settingsButton().exists()).toBe(false)

    store.selectedId.value = store.addLabel({ text: 'Lamp' })
    await nextTick()
    expect(showsSettings()).toBe(false)
    expect(settingsButton().attributes('aria-expanded')).toBe('false')
    await settingsButton().trigger('click')
    expect(showsSettings()).toBe(true)
  })

  it('shrinks a saved Project Settings height that no longer fits the window', async () => {
    store.selectedId.value = store.addLabel({ text: 'Lamp' })
    store.globalPanelHeight.value = 600
    wrapper = mount(Sidebar)
    await settingsButton().trigger('click')
    await setSidebarHeight(1000)
    expect(wrapper.find('.global-panel').attributes('style')).toContain('0 0 600px')
    await setSidebarHeight(500)
    expect(wrapper.find('.global-panel').attributes('style')).toContain('0 0 320px')
    // The saved height stays, so it comes back when the window grows again
    expect(store.globalPanelHeight.value).toBe(600)
  })
})
