import { useEventListener } from './useEventListener.js'

// Fields with this attribute hold text that is not part of the project (a search, a name that is asked for): there, the
// browser's own undo works
const OWN_UNDO = '[data-own-undo]'

/** @param {KeyboardEvent} e */
const actionOf = (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null
  const key = e.key.toLowerCase()
  if (key === 'z') return e.shiftKey ? 'redo' : 'undo'
  return key === 'y' && !e.shiftKey ? 'redo' : null
}

/**
 * Ctrl+Z (Cmd+Z on a Mac) undoes, Ctrl+Shift+Z and Ctrl+Y redo.
 *
 * @param {object} options
 * @param {() => void} options.undo
 * @param {() => void} options.redo
 * @param {() => boolean} options.isEnabled
 */
export function useUndoKeys({ undo, redo, isEnabled }) {
  useEventListener(window, 'keydown', (e) => {
    const action = actionOf(e)
    if (!action || !isEnabled()) return
    if (e.target instanceof Element && e.target.closest(OWN_UNDO)) return
    // Not the undo of the browser, which only knows the field
    e.preventDefault()
    if (action === 'undo') undo()
    else redo()
  })
}
