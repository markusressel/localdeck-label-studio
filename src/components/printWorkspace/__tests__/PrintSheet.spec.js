import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import PrintSheet from '../PrintSheet.vue'

const mouse = (type, options) =>
  new MouseEvent(type, { bubbles: true, cancelable: true, ...options })
const space = (type) => new KeyboardEvent(type, { code: 'Space', bubbles: true, cancelable: true })

describe('PrintSheet.vue', () => {
  let wrapper
  let canvas

  beforeEach(() => {
    wrapper = mount(PrintSheet, {
      attachTo: document.body,
      props: {
        open: true,
        format: 'A4',
        paper: { w: 210, h: 297 },
        material: 'transparent',
        offsetY: 0,
        places: ['a', 'b', null, null, null, null],
        cols: 3,
        labelWidth: 14,
        labelHeight: 14,
        zoom: 1,
        'onUpdate:zoom': (zoom) => wrapper.setProps({ zoom }),
      },
      slots: {
        default: ({ labelId, index, startDrag, endDrag }) =>
          h('p', {
            draggable: 'true',
            onDragstart: (e) => startDrag(e, labelId, index),
            onDragend: endDrag,
          }),
      },
    })
    canvas = wrapper.find('.print-preview-content').element
    canvas.scrollLeft = 100
    canvas.scrollTop = 100
  })

  afterEach(() => {
    vi.restoreAllMocks()
    wrapper.unmount()
  })

  const places = () => wrapper.findAll('.print-grid-slot')
  const dragBy = (button, x, y) => {
    canvas.dispatchEvent(mouse('mousedown', { button, clientX: 50, clientY: 50 }))
    window.dispatchEvent(mouse('mousemove', { clientX: 50 + x, clientY: 50 + y }))
    window.dispatchEvent(mouse('mouseup', { button }))
    window.dispatchEvent(mouse('mousemove', { clientX: 900, clientY: 900 }))
  }

  it('pans with the middle button until it is released', () => {
    dragBy(1, 30, -20)
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([70, 120])
  })

  it('pans with the left button only while Space is held', () => {
    document.body.dispatchEvent(space('keydown'))
    dragBy(0, 30, -20)
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([70, 120])

    document.body.dispatchEvent(space('keyup'))
    dragBy(0, 30, -20)
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([70, 120])
  })

  it('scrolls to the origin for the print, and back', () => {
    window.dispatchEvent(new Event('beforeprint'))
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([0, 0])
    window.dispatchEvent(new Event('afterprint'))
    expect([canvas.scrollLeft, canvas.scrollTop]).toEqual([100, 100])
  })

  it('zooms with the wheel around the mouse', async () => {
    // The sheet stays at 10,20 in the window: what the mouse points at moves with the zoom
    vi.spyOn(wrapper.find('.paper-sheet').element, 'getBoundingClientRect').mockReturnValue(
      /** @type {DOMRect} */ ({ left: 10, top: 20 }),
    )
    canvas.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -1, clientX: 110, clientY: 220, cancelable: true }),
    )
    await nextTick()
    expect(wrapper.props('zoom')).toBeCloseTo(1.1)
    expect(canvas.scrollLeft).toBeCloseTo(110)
    expect(canvas.scrollTop).toBeCloseTo(120)
  })

  it('stops at the smallest and the largest zoom', async () => {
    for (const [deltaY, limit] of [
      [-1, 4],
      [1, 0.3],
    ]) {
      for (let i = 0; i < 50; i++)
        await wrapper.find('.print-preview-content').trigger('wheel', { deltaY })
      expect(wrapper.props('zoom')).toBeCloseTo(limit)
    }
  })

  it('drags a label from its place to another one', async () => {
    let data = ''
    const dataTransfer = { setData: (_, text) => (data = text), getData: () => data }

    await places()[1].find('p').trigger('dragstart', { dataTransfer })
    expect(places()[1].classes('is-selected')).toBe(true)
    await places()[5].trigger('dragover')
    expect(places()[5].classes('is-drag-over')).toBe(true)

    await places()[5].trigger('drop', { dataTransfer })
    expect(wrapper.emitted('move')).toEqual([[[{ id: 'b', sourceIdx: 1, dc: 0, dr: 0 }], 5]])
    expect(wrapper.find('.is-selected, .is-drag-over').exists()).toBe(false)
  })

  it('drags the whole selection, with the distances to the dragged label', async () => {
    // Without layout every place is a point at 0,0, so a box around it selects all labels
    canvas.dispatchEvent(mouse('mousedown', { clientX: -5, clientY: -5 }))
    window.dispatchEvent(mouse('mousemove', { clientX: 5, clientY: 5 }))
    window.dispatchEvent(mouse('mouseup'))
    const setData = vi.fn()
    await places()[1].find('p').trigger('dragstart', { dataTransfer: { setData } })
    expect(JSON.parse(setData.mock.calls[0][1])).toEqual([
      { id: 'a', sourceIdx: 0, dc: -1, dr: 0 },
      { id: 'b', sourceIdx: 1, dc: 0, dr: 0 },
    ])
  })

  it('leaves no highlight when a drag is cancelled', async () => {
    await places()[4].trigger('dragover')
    await places()[0].find('p').trigger('dragend')
    expect(places()[4].classes('is-drag-over')).toBe(false)
  })
})
