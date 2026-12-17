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
 */
export const moveLabels = (grid, moved, targetIndex, cols, rows) => {
  const newGrid = [...grid]
  const targetCol = targetIndex % cols
  const targetRow = Math.floor(targetIndex / cols)

  const destinations = moved.map(item => {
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

  const sources = new Set(moved.map(item => item.sourceIdx))
  const taken = new Set()
  for (const idx of destinations) {
    if (taken.has(idx)) return newGrid
    if (grid[idx] && !sources.has(idx)) return newGrid
    taken.add(idx)
  }

  moved.forEach(item => newGrid[item.sourceIdx] = null)
  moved.forEach((item, i) => newGrid[destinations[i]] = item.id)
  return newGrid
}
