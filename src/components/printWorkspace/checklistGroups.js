/** @import { PrintEntry } from '../../types.js' */

/** @typedef {{ id: string, category: string, items: PrintEntry[] }} PrintGroup */

const nameOf = (/** @type {PrintEntry} */ item) => item.label.text || 'Unnamed'

/**
 * The entries of the print checklist in groups, one per deck and by name, the library last. The
 * entries of a group are sorted by the text of their label.
 *
 * Grouped by deck id, not by name: two decks may share a name, and a deck may be called like the
 * library group.
 *
 * @param {PrintEntry[]} items
 */
export const groupChecklistItems = (items) => {
  /** @type {Map<string, PrintGroup>} */
  const groups = new Map()
  items.forEach((item) => {
    const group = groups.get(item.groupId)
    if (group) group.items.push(item)
    else groups.set(item.groupId, { id: item.groupId, category: item.category, items: [item] })
  })

  groups.forEach((group) => group.items.sort((a, b) => nameOf(a).localeCompare(nameOf(b))))
  return [...groups.values()].sort((a, b) => {
    if (a.id === 'library') return 1
    if (b.id === 'library') return -1
    return a.category.localeCompare(b.category)
  })
}
