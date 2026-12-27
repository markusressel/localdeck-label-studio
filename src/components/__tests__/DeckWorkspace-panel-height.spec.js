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
    store.labels.value = []
    wrapper = mount(DeckWorkspace, { attachTo: document.body })
    setSize('.section-header', 'offsetHeight', 80)
    setSize('.device-preview-container', 'offsetWidth', 1000)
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

  it('fits the deck: header, keys at 1.5 times their size, gaps, frame, border', () => {
    expect(flex()).toBe('0 0 583px') // 80 + 4 * 18 mm * 1.5 + 3 * 6 + 2 * 37 + 2
    wrapper.unmount()
    expect(observers).toHaveLength(0)
  })

  it('takes the height the user drags, and fits again on a double click', async () => {
    await handle().trigger('keydown', { key: 'ArrowUp' })
    expect(store.deckPanelHeight.value).toBe(573)
    expect(flex()).toBe('0 0 573px')
    await handle().trigger('dblclick')
    expect(store.deckPanelHeight.value).toBeNull()
    expect(flex()).toBe('0 0 583px')
    wrapper.unmount()
  })

  it('draws the keys as large as the panel has room for', async () => {
    // jsdom writes the width of a key as calc(<px>)
    const keyScale = () => {
      const { width } = wrapper.find('.device-slot').element.style
      return parseFloat(width.replace('calc(', '')) / ((18 * 96) / 25.4)
    }
    const setSpace = async (width, height) => {
      setSize('.device-preview-container', 'offsetWidth', width)
      setSize('.device-preview-container', 'offsetHeight', height)
      await setWindowSpace(1000)
    }
    // 4 rows of 18 mm, the gaps between them and the frame
    const heightAt = (scale) => ((4 * 18 * 96) / 25.4) * scale + 3 * 6 + 74
    await setSpace(2000, heightAt(1.2))
    expect(keyScale()).toBeCloseTo(1.2, 3)
    await setSpace(((6 * 18 * 96) / 25.4) * 0.8 + 5 * 6 + 74, heightAt(1.2))
    expect(keyScale()).toBeCloseTo(0.8, 3)
    await setSpace(100, 100)
    expect(keyScale()).toBeCloseTo(0.5, 3)
    wrapper.unmount()
  })

  it('leaves room for the library, and keeps the saved height for a bigger window', async () => {
    store.deckPanelHeight.value = 700
    await setWindowSpace(600)
    expect(flex()).toBe('0 0 370px')
    await setWindowSpace(300)
    expect(flex()).toBe('0 0 200px')
    expect(store.deckPanelHeight.value).toBe(700)
    wrapper.unmount()
  })
})
