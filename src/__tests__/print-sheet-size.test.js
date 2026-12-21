import { describe, it, expect } from 'vitest'
import { createStore } from '../composables/useStore.js'
import { fitCount } from '../utils/printGrid.js'

const createMemoryStorage = () => {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

// The places on the sheet: the paper less its 5 mm margin on each side
describe('places on the print sheet', () => {
  const sheet = (format, width, height, offset = 0) => {
    const store = createStore({ storage: createMemoryStorage(), lifecycleTarget: null })
    store.printFormat.value = format
    store.labelWidth.value = width
    store.labelHeight.value = height
    store.printOffsetY.value = offset
    return { cols: store.cols.value, rows: store.rows.value }
  }

  it.each([
    ['A4', 14, 14, { cols: 14, rows: 20 }],
    ['A4-L', 14, 14, { cols: 20, rows: 14 }],
    ['Letter', 14, 14, { cols: 14, rows: 19 }],
  ])('fits %s with %dx%d mm labels', (format, w, h, expected) => {
    expect(sheet(format, w, h)).toEqual(expected)
  })

  it('counts a row that fits exactly, despite floating point rounding', () => {
    // 279.4 - 10 = 269.4 = 20 × 13.47, but 269.4 / 13.47 is 19.999999999999996
    expect(sheet('Letter', 14, 13.47).rows).toBe(20)
    expect(fitCount(269.4, 13.47)).toBe(20)
  })

  it('leaves out the rows that the top margin of the printer pushes past the bottom margin', () => {
    // A4, 14 mm: 20 rows need 280 of the 287 mm; 7 mm are spare
    expect(sheet('A4', 14, 14, 7).rows).toBe(20)
    expect(sheet('A4', 14, 14, 8).rows).toBe(19)
    expect(sheet('A4', 14, 14, 50).rows).toBe(16)
  })
})
