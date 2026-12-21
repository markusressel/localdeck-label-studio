/** @import { PrintPlaces } from '../../types.js' */

const CUT_LINE = '0.5pt dashed black'

/**
 * The cut lines around place `index` as a style: right and bottom always, left and top only where no
 * label is next to it, so two neighbors share one line. A free place has none.
 *
 * @param {PrintPlaces} places - what is on each place, row by row, null for a free one
 * @param {number} index
 * @param {number} cols - places per row
 */
export const cutLineStyle = (places, index, cols) => {
  if (!places[index]) return {}
  const isFirstInRow = index % cols === 0
  return {
    borderRight: CUT_LINE,
    borderBottom: CUT_LINE,
    ...((isFirstInRow || !places[index - 1]) && { borderLeft: CUT_LINE }),
    ...(!places[index - cols] && { borderTop: CUT_LINE }),
  }
}
