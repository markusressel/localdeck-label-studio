// What a dragged label carries from the label library or a key to where it is dropped

const LIBRARY = 'library'

/**
 * Call in a dragstart handler.
 *
 * @param {DataTransfer} dataTransfer
 * @param {string} labelId
 * @param {string} source - where the drag begins: 'library' or the position of the key
 */
export const writeLabelDrag = (dataTransfer, labelId, source) => {
  dataTransfer.setData('text/plain', labelId)
  dataTransfer.setData('source', source)
  dataTransfer.effectAllowed = 'move'
}

/**
 * Call in a drop handler. Returns null for a drag that comes neither from the library nor from a key.
 *
 * @param {DataTransfer} dataTransfer
 * @returns {{ labelId: string, fromSlot: number | null } | null} fromSlot is null for the library
 */
export const readLabelDrag = (dataTransfer) => {
  const labelId = dataTransfer.getData('text/plain')
  const source = dataTransfer.getData('source')
  const fromSlot = source === LIBRARY ? null : Number.parseInt(source, 10)
  if (!labelId || Number.isNaN(fromSlot)) return null
  return { labelId, fromSlot }
}
