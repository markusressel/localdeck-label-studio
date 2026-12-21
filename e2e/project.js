// The labels of the sample project, in the order of the library. The last two are on no key
export const LABELS = ['Lamp', 'Fan', 'Door', 'Radio', 'Heater']

/**
 * A saved project with a deck of 6 × 4 keys. Lamp, Fan and Door are on the first three keys of the top row, which
 * have the numbers 19, 20 and 21.
 */
export const sampleProject = (settings = {}) => ({
  version: 3,
  decks: [
    { id: 'hall', name: 'Hall', width: 6, height: 4, slots: { 0: 'lamp', 1: 'fan', 2: 'door' } },
  ],
  activeDeckId: 'hall',
  labels: LABELS.map((text) => ({ id: text.toLowerCase(), text, icon: 'mdi:home' })),
  ...settings,
})

/** A project with a label on each of the 24 keys. */
export const fullDeckProject = (settings = {}) => {
  const labels = Array.from({ length: 24 }, (_, i) => ({ id: `label-${i}`, text: `Label ${i}` }))
  const slots = Object.fromEntries(labels.map((label, i) => [i, label.id]))
  return {
    ...sampleProject(settings),
    decks: [{ id: 'hall', name: 'Hall', width: 6, height: 4, slots }],
    labels,
  }
}
