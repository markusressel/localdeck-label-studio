// The format of a saved or exported project, and the migrations of older data.
// Plain functions without Vue; see docs/reference/project-file.md.
import { createDefaultDecks } from './deck.js'

export const STATE_VERSION = 3

// 2D preview presets per label material: intensity is how much light gets
// through the label (film most, thick paper least), translucency how visible
// the LED hotspot stays, falloff how far the material scatters the light
export const PREVIEW_2D_PRESETS = {
  transparent: { preview2dTranslucency: 1.0, preview2dFalloff: 0.0 },
  'thin-paper': { preview2dTranslucency: 0.5, preview2dFalloff: 4.0 },
  'thick-paper': { preview2dTranslucency: 0.2, preview2dFalloff: 8.0 }
}

// migrations[n] upgrades saved data from version n to n + 1, in place
const migrations = [
  (data) => {
    // Labels used to store their own deckSlot, and stored the old global
    // defaults (10 / 24, black) as explicit overrides.
    if (!data.decks) data.decks = createDefaultDecks()
    const deck = data.decks.find(d => d.id === (data.activeDeckId || data.decks[0].id))
    ;(data.labels || []).forEach(l => {
      if (l.textSize === 10 && l.textColor === '#000000') { l.textSize = null; l.textColor = null }
      if (l.iconSize === 24 && l.iconColor === '#000000') { l.iconSize = null; l.iconColor = null }
      if (l.deckSlot !== undefined && l.deckSlot !== null && deck) {
        if (!deck.slots) deck.slots = {}
        deck.slots[l.deckSlot] = l.id
      }
      delete l.deckSlot
      delete l.print
    })
  },
  (data) => {
    // The 2D presets were wrong (film let no light through); reset the saved
    // 2D render values to the corrected preset of the saved material
    Object.assign(data, PREVIEW_2D_PRESETS[data.material] ?? PREVIEW_2D_PRESETS.transparent)
  },
  (data) => {
    // LED intensity now scales the whole LED output instead of being part of
    // the material presets, and the presets changed; reset both
    data.preview2dLedIntensity = 1
    Object.assign(data, PREVIEW_2D_PRESETS[data.material] ?? PREVIEW_2D_PRESETS.transparent)
  }
]

/** Upgrades `data` to STATE_VERSION, in place, and returns it. */
export const migrateState = (data) => {
  for (let v = data.version || 0; v < STATE_VERSION; v++) migrations[v](data)
  data.version = STATE_VERSION
  return data
}

// A project is an object with a decks or a labels array; anything else
// (an empty object, an array, a number) would silently reset the project
export const isProjectObject = (data) =>
  data !== null && typeof data === 'object' && !Array.isArray(data) &&
  (Array.isArray(data.decks) || Array.isArray(data.labels))
