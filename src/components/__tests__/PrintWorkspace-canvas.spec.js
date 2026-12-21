import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrintWorkspace from '../PrintWorkspace.vue'
import { useStore } from '../../composables/useStore.js'
import { parseMovePayload } from '../../utils/printGrid.js'

const SLOT_PX = 50

// jsdom has no layout: the sheet is at 0,0 and place i at its row and column, SLOT_PX wide
const fakeLayout = (cols) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    if (this.classList.contains('print-grid-slot')) {
      const i = [...this.parentElement.children].indexOf(this)
      const left = (i % cols) * SLOT_PX
      const top = Math.floor(i / cols) * SLOT_PX
      return {
        left,
        top,
        right: left + SLOT_PX,
        bottom: top + SLOT_PX,
        width: SLOT_PX,
        height: SLOT_PX,
      }
    }
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
  })
}

const mouse = (type, x, y, extra = {}) =>
  new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, ...extra })

describe('PrintWorkspace.vue canvas', () => {
  let store
  let wrapper

  beforeEach(async () => {
    store = useStore()
    store.printFormat.value = 'A4'
    store.printOffsetY.value = 0
    store.labelWidth.value = 14
    store.labelHeight.value = 14
    store.labels.value = []
    for (let i = 0; i < 3; i++) store.addLabel({ text: `L${i}` })
    store.selectedPrintIds.value = store.printChecklistItems.value.map((item) => item.id)
    store.printZoom.value = 1
    store.previewMode.value = true
    wrapper = mount(PrintWorkspace, { attachTo: document.body })
    await nextTick()
    fakeLayout(store.cols.value)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    store.previewMode.value = false
    wrapper.unmount()
  })

  const sheet = () => wrapper.find('.paper-sheet').element
  const selected = () =>
    wrapper
      .findAll('.print-grid-slot')
      .map((s, i) => (s.classes('is-selected') ? i : -1))
      .filter((i) => i >= 0)

  it('adds the labels in a Shift box to those already selected', async () => {
    // places 0, 1 and 2 hold the labels, in the first row
    sheet().dispatchEvent(mouse('mousedown', 10, 10 + SLOT_PX))
    window.dispatchEvent(mouse('mousemove', 60, 10))
    window.dispatchEvent(mouse('mouseup', 60, 10))
    await nextTick()
    expect(selected()).toEqual([0, 1])

    sheet().dispatchEvent(mouse('mousedown', 140, 10 + SLOT_PX, { shiftKey: true }))
    window.dispatchEvent(mouse('mousemove', 120, 10, { shiftKey: true }))
    window.dispatchEvent(mouse('mouseup', 120, 10))
    await nextTick()
    expect(selected()).toEqual([0, 1, 2])
  })

  it('ends a box selection when the button is released outside the canvas', async () => {
    sheet().dispatchEvent(mouse('mousedown', 10, 10 + SLOT_PX))
    window.dispatchEvent(mouse('mousemove', 60, 10))
    await nextTick()
    expect(wrapper.find('.print-selection-box').exists()).toBe(true)

    window.dispatchEvent(mouse('mouseup', -500, -500))
    window.dispatchEvent(mouse('mousemove', 200, 10))
    await nextTick()
    expect(wrapper.find('.print-selection-box').exists()).toBe(false)
    expect(selected()).toEqual([0, 1])
  })

  it('clears the selection before printing, so its highlight is not printed', async () => {
    sheet().dispatchEvent(mouse('mousedown', 10, 10 + SLOT_PX))
    window.dispatchEvent(mouse('mousemove', 60, 10))
    window.dispatchEvent(mouse('mouseup', 60, 10))
    await nextTick()
    expect(selected()).toEqual([0, 1])
    window.dispatchEvent(new Event('beforeprint'))
    await nextTick()
    expect(selected()).toEqual([])
  })

  it('ignores a drop that is not a move of labels on the sheet', async () => {
    const before = [...store.printGrid.value]
    const drop = (data) => {
      const event = new Event('drop', { bubbles: true })
      event.dataTransfer = { getData: () => data }
      wrapper.findAll('.print-grid-slot')[5].element.dispatchEvent(event)
    }
    expect(() => drop('not json')).not.toThrow()
    drop(JSON.stringify([{ id: 'foreign', sourceIdx: 0, dc: 0, dr: 0 }]))
    expect(store.printGrid.value).toEqual(before)
  })
})

describe('Space for panning', () => {
  let store
  let wrapper

  beforeEach(() => {
    store = useStore()
    wrapper = mount(PrintWorkspace, { attachTo: document.body })
  })
  afterEach(() => {
    store.previewMode.value = false
    wrapper.unmount()
  })

  const pressSpace = (target) => {
    const event = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true })
    target.dispatchEvent(event)
    return event.defaultPrevented
  }

  it('is not taken while the print view is closed', () => {
    store.previewMode.value = false
    expect(pressSpace(document.body)).toBe(false)
  })

  it('is taken on the open print view', async () => {
    store.previewMode.value = true
    await nextTick()
    expect(pressSpace(document.body)).toBe(true)
  })

  it('is taken again after a click on the canvas', async () => {
    store.previewMode.value = true
    await nextTick()
    const button = document.createElement('button')
    document.body.appendChild(button)
    button.focus()
    wrapper.find('.print-preview-content').element.dispatchEvent(mouse('mousedown', 0, 0))
    window.dispatchEvent(mouse('mouseup', 0, 0))
    expect(pressSpace(document.activeElement)).toBe(true)
    button.remove()
  })

  it('stays with a focused button', async () => {
    store.previewMode.value = true
    await nextTick()
    const button = document.createElement('button')
    document.body.appendChild(button)
    expect(pressSpace(button)).toBe(false)
    button.remove()
  })
})

describe('parseMovePayload', () => {
  const grid = ['a', null, 'b']

  it('reads a move of labels that are on the grid', () => {
    const moved = [
      { id: 'a', sourceIdx: 0, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 2, dc: 2, dr: 0 },
    ]
    expect(parseMovePayload(JSON.stringify(moved), grid)).toEqual(moved)
  })

  it.each([
    ['no data', ''],
    ['no JSON', '{oops'],
    ['no list', '{"id":"a"}'],
    ['an empty list', '[]'],
    ['an id that is not at its place', '[{"id":"b","sourceIdx":0,"dc":0,"dr":0}]'],
    ['a place outside the grid', '[{"id":"a","sourceIdx":9,"dc":0,"dr":0}]'],
    ['an offset that is no number', '[{"id":"a","sourceIdx":0,"dc":"x","dr":0}]'],
  ])('rejects %s', (_, text) => {
    expect(parseMovePayload(text, grid)).toBeNull()
  })
})
