/**
 * What a key press on a focused tile asks for: an action of the deck or the library.
 *
 * @typedef {'copy' | 'cut' | 'paste' | 'clear' | 'edit'} TileCommand
 */

/** @type {Record<string, TileCommand>} */
const WITH_CTRL = { c: 'copy', x: 'cut', v: 'paste' }
/** @type {Record<string, TileCommand>} */
const ALONE = { Delete: 'clear', Backspace: 'clear', F2: 'edit' }

/**
 * @param {KeyboardEvent} e
 * @returns {TileCommand | undefined}
 */
export const tileCommandOf = (e) => {
  if (e.altKey || e.shiftKey) return undefined
  return e.ctrlKey || e.metaKey ? WITH_CTRL[e.key.toLowerCase()] : ALONE[e.key]
}
