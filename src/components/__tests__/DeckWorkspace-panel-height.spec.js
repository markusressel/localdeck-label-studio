import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import DeckWorkspace from '../DeckWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('DeckWorkspace.vue height of the deck panel', () => {
  let store
  let wrapper
  let observers

  beforeEach(async () => {
    observers = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback) {
          this.callback = callback
          observers.push(this)
        }
        observe() {}
        disconnect() {
          observers.splice(observers.indexOf(this), 1)
        }
      },
    )
    store = useStore()
    store.deckPanelHeight.value = null
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    setSize('.section-header', 'offsetHeight', 80)
    setSize('.localdeck-device', 'offsetHeight', 300)
    wrapper.find('.localdeck-device').element.style.margin = '32px 0'
    setSize('.deck-preview-panel', 'offsetHeight', 402)
    setSize('.deck-preview-panel', 'clientHeight', 400)
    await setWindowSpace(1000)
  })

  afterEach(() => {
    store.deckPanelHeight.value = null
    vi.unstubAllGlobals()
  })

  const setSize = (selector, property, value) =>
    Object.defineProperty(wrapper.find(selector).element, property, { configurable: true, value })
  const setWindowSpace = async (height) => {
    setSize('.grid-section', 'clientHeight', height)
    observers.forEach((observer) => observer.callback())
    await nextTick()
  }
  const flex = () => wrapper.find('.deck-preview-panel').element.style.flex
  const handle = () => wrapper.find('[role="separator"]')

  it('fits the deck: header, device with margins, border', () => {
    expect(flex()).toBe('0 0 446px') // 80 + 300 + 2 * 32 + 2
    wrapper.unmount()
    expect(observers).toHaveLength(0)
  })

  it('takes the height the user drags, and fits again on a double click', async () => {
    await handle().trigger('keydown', { key: 'ArrowUp' })
    expect(store.deckPanelHeight.value).toBe(436)
    expect(flex()).toBe('0 0 436px')
    await handle().trigger('dblclick')
    expect(store.deckPanelHeight.value).toBeNull()
    expect(flex()).toBe('0 0 446px')
    wrapper.unmount()
  })

  it('leaves room for the library, and keeps the saved height for a bigger window', async () => {
    store.deckPanelHeight.value = 700
    await setWindowSpace(600)
    expect(flex()).toBe('0 0 450px')
    await setWindowSpace(300)
    expect(flex()).toBe('0 0 200px')
    expect(store.deckPanelHeight.value).toBe(700)
    wrapper.unmount()
  })
})
