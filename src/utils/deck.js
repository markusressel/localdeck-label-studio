// Deck helpers without state. A deck is { id, name, width, height, slots },
// where slots maps the position of a key ("0" is the top left key) to a label id.

export const createDeck = (id, name) => ({ id, name, width: 6, height: 4, slots: {} })

export const createDefaultDecks = () => [createDeck('default', 'Main Deck')]

// The slots of a deck's visible keys: a deck made smaller keeps the labels of
// its hidden keys in `slots`, so they come back when it grows again
export const visibleSlotIndexes = (deck) => {
  if (!deck.slots) return []
  return Object.keys(deck.slots).filter(slotIdx => Number(slotIdx) < deck.width * deck.height)
}
