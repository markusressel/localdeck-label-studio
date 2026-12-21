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
  'thick-paper': { preview2dTranslucency: 0.2, preview2dFalloff: 8.0 },
}

// migrations[n] upgrades saved data from version n to n + 1, in place
const migrations = [
  (data) => {
    // Labels used to store their own deckSlot, and stored the old global
    // defaults (10 / 24, black) as explicit overrides.
    if (!data.decks) data.decks = createDefaultDecks()
    const deck = data.decks.find((d) => d.id === (data.activeDeckId || data.decks[0].id))
    ;(data.labels || []).forEach((l) => {
      if (l.textSize === 10 && l.textColor === '#000000') {
        l.textSize = null
        l.textColor = null
      }
      if (l.iconSize === 24 && l.iconColor === '#000000') {
        l.iconSize = null
        l.iconColor = null
      }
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
  },
]

/** Upgrades `data` to STATE_VERSION, in place, and returns it. */
const migrateState = (data) => {
  for (let v = data.version || 0; v < STATE_VERSION; v++) migrations[v](data)
  data.version = STATE_VERSION
  return data
}

// A project is an object with a decks or a labels array; anything else
// (an empty object, an array, a number) would silently reset the project
export const isProjectObject = (data) =>
  data !== null &&
  typeof data === 'object' &&
  !Array.isArray(data) &&
  (Array.isArray(data.decks) || Array.isArray(data.labels))

/** The project in `text`, the content of a project file; throws if it is no JSON or holds no project. */
export const parseProject = (text) => {
  const data = JSON.parse(text)
  if (!isProjectObject(data)) throw new Error('Not a LocalDeck Label Studio project')
  return data
}

const MIN_DECK_SIZE = 1
const MAX_DECK_SIZE = 24

/** A deck width or height: a whole number from MIN_DECK_SIZE to MAX_DECK_SIZE, or `fallback` for no number. */
export const clampDeckSize = (value, fallback) => {
  const n = Number(value)
  if (value === null || value === '' || !Number.isFinite(n)) return fallback
  return Math.min(MAX_DECK_SIZE, Math.max(MIN_DECK_SIZE, Math.round(n)))
}

// The type of each setting; a setting of another type is dropped, so it keeps
// the value it had, as a missing one does
const SETTING_CHECKS = {
  width: 'size',
  height: 'size',
  material: 'string',
  globalLightColor: 'string',
  globalLightBrightness: 'number',
  globalLightEffect: 'string',
  globalTextSize: 'number',
  globalTextColor: 'string',
  globalIconSize: 'number',
  globalIconColor: 'string',
  globalIconFlatten: 'boolean',
  globalBackgroundColor: 'string',
  zoomLevel: 'number',
  deckPanelHeight: 'number',
  globalPanelHeight: 'number',
  darkRoom: 'boolean',
  preview2dLedIntensity: 'number',
  preview2dTranslucency: 'number',
  preview2dFalloff: 'number',
  selectedId: 'string',
  printFormat: 'string',
  printOffsetY: 'number',
  selectedPrintIds: 'array',
  printGrid: 'array',
}

const isValidSetting = (check, value) => {
  switch (check) {
    // label sizes divide the paper, so they must be above 0
    case 'size':
      return typeof value === 'number' && Number.isFinite(value) && value > 0
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
    case 'array':
      return Array.isArray(value)
    default:
      return typeof value === check
  }
}

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

// An id as the app uses it: a non-empty string; numbers of generated files become strings
const toId = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return typeof value === 'string' && value !== '' ? value : null
}

/**
 * Checks and repairs a project (see isProjectObject) after the migrations, so
 * the app can rely on its shape; changes `data` in place and returns it.
 * Valid data is left as it is, so files of older versions keep loading.
 *
 * - labels: entries that are no object are dropped; a label without an id,
 *   or with the id of an earlier label, gets a new one
 * - decks: at least one; each with an id of its own, a name, a width and
 *   height from 1 to 24 and a slots object that points only to labels
 * - activeDeckId names a deck; printGrid and selectedPrintIds hold only ids
 * - a setting of the wrong type is dropped (it keeps its current value)
 *
 * @param {object} data
 * @param {() => string} newId - makes an id for a label or deck that has none
 */
export const normalizeProject = (data, newId) => {
  // Shape first: the migrations expect arrays of objects
  data.labels = Array.isArray(data.labels) ? data.labels.filter(isPlainObject) : []
  data.decks = Array.isArray(data.decks) ? data.decks.filter(isPlainObject) : []
  if (!data.decks.length) delete data.decks

  const uniqueId = (id, taken) => {
    let result = toId(id)
    while (result === null || taken.has(result)) result = newId()
    taken.add(result)
    return result
  }

  // Before the migrations, which put labels on keys by their id
  const labelIds = new Set()
  data.labels.forEach((label) => {
    label.id = uniqueId(label.id, labelIds)
  })

  migrateState(data)

  const deckIds = new Set()
  const decks = data.decks?.length ? data.decks : createDefaultDecks()
  decks.forEach((deck) => {
    deck.id = uniqueId(deck.id, deckIds)
    if (typeof deck.name !== 'string') deck.name = 'Deck'
    deck.width = clampDeckSize(deck.width, 6)
    deck.height = clampDeckSize(deck.height, 4)
    const slots = {}
    if (isPlainObject(deck.slots)) {
      for (const [slotIdx, labelId] of Object.entries(deck.slots)) {
        const id = toId(labelId)
        if (/^\d+$/.test(slotIdx) && labelIds.has(id)) slots[slotIdx] = id
      }
    }
    deck.slots = slots
  })
  data.decks = decks

  if (!deckIds.has(toId(data.activeDeckId))) data.activeDeckId = decks[0].id
  else data.activeDeckId = toId(data.activeDeckId)

  for (const [key, check] of Object.entries(SETTING_CHECKS)) {
    if (data[key] !== undefined && data[key] !== null && !isValidSetting(check, data[key]))
      delete data[key]
  }
  if (data.printGrid)
    data.printGrid = data.printGrid.map((id) => (typeof id === 'string' ? id : null))
  if (data.selectedPrintIds)
    data.selectedPrintIds = data.selectedPrintIds.filter((id) => typeof id === 'string')

  return data
}
