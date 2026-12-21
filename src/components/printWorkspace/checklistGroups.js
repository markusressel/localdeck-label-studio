const nameOf = (item) => item.label.text || 'Unnamed'

/**
 * The entries of the print checklist in groups, one per deck and by name, the library last. The
 * entries of a group are sorted by the text of their label.
 *
 * Grouped by deck id, not by name: two decks may share a name, and a deck may be called like the
 * library group.
 */
export const groupChecklistItems = (items) => {
  const groups = new Map()
  items.forEach((item) => {
    if (!groups.has(item.groupId))
      groups.set(item.groupId, { id: item.groupId, category: item.category, items: [] })
    groups.get(item.groupId).items.push(item)
  })

  groups.forEach((group) => group.items.sort((a, b) => nameOf(a).localeCompare(nameOf(b))))
  return [...groups.values()].sort((a, b) => {
    if (a.id === 'library') return 1
    if (b.id === 'library') return -1
    return a.category.localeCompare(b.category)
  })
}
