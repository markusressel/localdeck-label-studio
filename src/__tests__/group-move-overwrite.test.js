import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { useStore } from '../composables/useStore.js'
import { usePrintCanvas } from '../composables/usePrintCanvas.js'
import { moveLabels } from '../utils/printGrid.js'

// Runs usePrintCanvas inside a component, so its lifecycle hooks have an owner
const mountCanvas = () => {
  let canvas
  mount(
    defineComponent({
      setup() {
        canvas = usePrintCanvas({ previewContentRef: ref(null), paperSheetRef: ref(null) })
        return () => h('div')
      },
    }),
  )
  return canvas
}

const dropEvent = (payload) => ({
  dataTransfer: { getData: () => JSON.stringify(payload) },
})

describe('moving several labels on the print sheet', () => {
  let store, canvas

  beforeEach(() => {
    store = useStore()
    canvas = mountCanvas()
  })

  it('does not overwrite a label that is not part of the moved group', () => {
    const cols = store.cols.value
    const grid = new Array(store.totalPrintSlots.value).fill(null)
    grid[0] = 'a'
    grid[1] = 'b'
    grid[2] = 'c' // not selected
    store.printGrid.value = grid

    // Drag a and b one place to the right: b would land on c
    canvas.onPrintDrop(
      dropEvent([
        { id: 'a', sourceIdx: 0, dc: 0, dr: 0 },
        { id: 'b', sourceIdx: 1, dc: 1, dr: 0 },
      ]),
      1,
    )

    const placed = store.printGrid.value.filter(Boolean).sort()
    expect(cols).toBeGreaterThan(3)
    expect(placed).toEqual(['a', 'b', 'c'])
  })
})

describe('moveLabels', () => {
  // A sheet of 3 columns and 2 rows
  const cols = 3
  const rows = 2

  it('swaps a single label with the label at the target place', () => {
    const grid = ['a', null, 'b', null, null, null]
    expect(moveLabels(grid, [{ id: 'a', sourceIdx: 0, dc: 0, dr: 0 }], 2, cols, rows)).toEqual([
      'b',
      null,
      'a',
      null,
      null,
      null,
    ])
  })

  it('moves a group onto free places and keeps the distances', () => {
    const grid = ['a', 'b', null, null, null, null]
    const moved = [
      { id: 'a', sourceIdx: 0, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 1, dc: 1, dr: 0 },
    ]
    expect(moveLabels(grid, moved, 3, cols, rows)).toEqual([null, null, null, 'a', 'b', null])
  })

  it('moves a group onto places of its own labels', () => {
    const grid = ['a', 'b', null, null, null, null]
    const moved = [
      { id: 'a', sourceIdx: 0, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 1, dc: 1, dr: 0 },
    ]
    expect(moveLabels(grid, moved, 1, cols, rows)).toEqual([null, 'a', 'b', null, null, null])
  })

  it('leaves everything in place when a group would land on another label', () => {
    const grid = ['a', 'b', null, null, 'c', null]
    const moved = [
      { id: 'a', sourceIdx: 0, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 1, dc: 1, dr: 0 },
    ]
    expect(moveLabels(grid, moved, 3, cols, rows)).toEqual(grid)
  })

  it('keeps a label that would land outside the sheet at its place', () => {
    const grid = [null, 'a', 'b', null, null, null]
    const moved = [
      { id: 'a', sourceIdx: 1, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 2, dc: 1, dr: 0 },
    ]
    // Dropped on the last place: a lands on 5, b would land outside the sheet and stays on 2
    expect(moveLabels(grid, moved, 5, cols, rows)).toEqual([null, null, 'b', null, null, 'a'])
  })

  it('leaves everything in place when a label staying at its place would be overwritten', () => {
    const grid = [null, 'a', 'b', null, null, null]
    const moved = [
      { id: 'a', sourceIdx: 1, dc: 0, dr: 0 },
      { id: 'b', sourceIdx: 2, dc: 1, dr: 0 },
    ]
    // Dropped one place to the right: a would land on 2, where b stays because it would land outside the sheet
    expect(moveLabels(grid, moved, 2, cols, rows)).toEqual(grid)
  })
})
