/** @import { MovedLabel, PrintPlaces } from '../types.js' */

/**
 * The paper formats of the print view: size of the sheet in mm, and the page
 * size the print asks the browser for (CSS @page size).
 *
 * @type {Record<string, { w: number, h: number, pageSize: string }>}
 */
const PAPER_FORMATS = {
  A4: { w: 210, h: 297, pageSize: 'A4 portrait' },
  'A4-L': { w: 297, h: 210, pageSize: 'A4 landscape' },
  Letter: { w: 215.9, h: 279.4, pageSize: 'Letter portrait' },
}

/**
 * An unknown format (from a damaged project file) prints as Letter, as it always did.
 *
 * @param {string} format
 */
export const paperFormat = (format) => PAPER_FORMATS[format] ?? PAPER_FORMATS.Letter

/**
 * How many labels of `size` mm fit side by side into `space` mm. The tolerance
 * keeps a label that fits exactly (Letter: 279.4 - 10 = 20 × 13.47 mm) from
 * being lost to floating point rounding.
 *
 * @param {number} space
 * @param {number} size
 */
export const fitCount = (space, size) =>
  size > 0 ? Math.max(0, Math.floor(space / size + 1e-9)) : 0

/**
 * Move dragged labels on the print sheet.
 *
 * grid: the print places, row by row (an entry id or null).
 * moved: the dragged labels, { id, sourceIdx, dc, dr }: dc/dr is the offset to the label under the cursor.
 * targetIndex: the place the label under the cursor was dropped on.
 *
 * One label swaps with the label at the target place. Several labels keep their distance to each other; a label
 * that would land outside the sheet stays where it was. If a label would land on a place taken by a label that is
 * not moved (or two labels on the same place), nothing moves, so no label is lost.
 *
 * Returns a new grid; the given one is not changed.
 *
 * @param {PrintPlaces} grid
 * @param {MovedLabel[]} moved
 * @param {number} targetIndex
 * @param {number} cols
 * @param {number} rows
 */
export const moveLabels = (grid, moved, targetIndex, cols, rows) => {
  const newGrid = [...grid]
  const targetCol = targetIndex % cols
  const targetRow = Math.floor(targetIndex / cols)

  const destinations = moved.map((item) => {
    const c = targetCol + item.dc
    const r = targetRow + item.dr
    const inside = c >= 0 && c < cols && r >= 0 && r < rows
    return inside ? r * cols + c : item.sourceIdx
  })

  if (moved.length === 1) {
    const [item] = moved
    const idx = destinations[0]
    newGrid[item.sourceIdx] = grid[idx] // swap
    newGrid[idx] = item.id
    return newGrid
  }

  const sources = new Set(moved.map((item) => item.sourceIdx))
  const taken = new Set()
  for (const idx of destinations) {
    if (taken.has(idx)) return newGrid
    if (grid[idx] && !sources.has(idx)) return newGrid
    taken.add(idx)
  }

  moved.forEach((item) => (newGrid[item.sourceIdx] = null))
  moved.forEach((item, i) => (newGrid[destinations[i]] = item.id))
  return newGrid
}

/**
 * The labels of a drop on the print sheet, read from the drag data of
 * onPrintDragStart (JSON text), or null if it is not a move of labels that
 * are on `grid` right now: a drag from elsewhere, another window of the app or
 * a stale drag must not put unknown ids on the sheet.
 *
 * @param {string} text
 * @param {PrintPlaces} grid
 * @returns {MovedLabel[] | null}
 */
export const parseMovePayload = (text, grid) => {
  let moved
  try {
    moved = JSON.parse(text)
  } catch {
    return null
  }
  if (!Array.isArray(moved) || moved.length === 0) return null
  const valid = moved.every(
    (item) =>
      item &&
      typeof item.id === 'string' &&
      Number.isInteger(item.sourceIdx) &&
      Number.isInteger(item.dc) &&
      Number.isInteger(item.dr) &&
      grid[item.sourceIdx] === item.id,
  )
  return valid ? moved : null
}
