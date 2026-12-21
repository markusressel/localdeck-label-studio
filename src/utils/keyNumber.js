// The number of a key as the deck shows it: 1 is the bottom left key, counted row by row upwards.
// slotIndex is the position in deck.slots (0 is the top left key, counted row by row downwards).
// Returns null for a key that is outside the deck, e.g. after the deck was made smaller.
/**
 * @param {string | number} slotIndex
 * @param {number} width
 * @param {number} height
 */
export const getKeyNumber = (slotIndex, width, height) => {
  const index = Number(slotIndex)
  if (!Number.isInteger(index) || index < 0 || index >= width * height) return null
  const row = Math.floor(index / width)
  const col = index % width
  return (height - 1 - row) * width + col + 1
}
