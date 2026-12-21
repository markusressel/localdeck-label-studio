import { describe, it, expect } from 'vitest'
import { groupChecklistItems } from '../checklistGroups.js'

const item = (groupId, category, text) => ({
  id: `${groupId}-${text}`,
  groupId,
  category,
  label: { text },
})

describe('groupChecklistItems', () => {
  it('sorts the decks by name, puts the library last and sorts the entries by text', () => {
    const items = [
      item('library', 'Library (Unused)', 'Spare'),
      item('deck-2', 'Office', 'b'),
      item('deck-2', 'Office', ''), // sorted as "Unnamed", as the list shows it
      item('deck-2', 'Office', 'z'),
      item('deck-2', 'Office', 'a'),
      item('deck-1', 'Zoo', 'x'),
    ]
    const groups = groupChecklistItems(items)
    expect(groups.map((g) => [g.id, g.items.map((i) => i.label.text)])).toEqual([
      ['deck-2', ['a', 'b', '', 'z']],
      ['deck-1', ['x']],
      ['library', ['Spare']],
    ])
  })
})
