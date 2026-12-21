import { describe, it, expect } from 'vitest'
import { cutLineStyle } from '../cutLines.js'

// The sides of place `index` with a cut line, on a sheet of 3 columns
const sidesOf = (places, index) =>
  Object.keys(cutLineStyle(places, index, 3))
    .map((key) => key.replace('border', ''))
    .sort()

describe('cutLineStyle', () => {
  it('draws no line around a free place', () => {
    expect(sidesOf([null, 'a', null], 0)).toEqual([])
  })

  it('draws all four lines around a label that stands alone', () => {
    const places = [null, null, null, null, 'a', null, null, null, null]
    expect(sidesOf(places, 4)).toEqual(['Bottom', 'Left', 'Right', 'Top'])
  })

  it('leaves the shared line to the label on the left and the one above', () => {
    const places = ['a', 'b', null, 'c', 'd', null]
    expect(sidesOf(places, 1)).toEqual(['Bottom', 'Right', 'Top'])
    expect(sidesOf(places, 3)).toEqual(['Bottom', 'Left', 'Right'])
    expect(sidesOf(places, 4)).toEqual(['Bottom', 'Right'])
  })

  it('does not take the last label of the row above for a left neighbor', () => {
    const places = [null, null, 'a', 'b', null, null]
    expect(sidesOf(places, 3)).toEqual(['Bottom', 'Left', 'Right', 'Top'])
  })
})
