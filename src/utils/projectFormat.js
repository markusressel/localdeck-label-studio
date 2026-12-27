// The format of a saved or exported project, and the migrations of older data.
// Plain functions without Vue; see docs/reference/project-file.md.
/** @import { Deck, Label, Project, ProjectSettings } from '../types.js' */
import { createDefaultDecks } from './deck.js'
import { cleanDrawing } from './iconDrawing.js'

export const STATE_VERSION = 4

/**
 * A label as a project of any version holds it. The first versions stored the key in the label.
 *
 * @typedef {Label & { deckSlot?: number | null, print?: unknown }} SavedLabel
 */

/**
 * A project of any version, once normalizeProject() has made sure of its labels and decks. Settings may still have any
 * value.
 *
 * @typedef {Record<string, unknown> & {
 *   version?: number, labels: SavedLabel[], decks?: Deck[], activeDeckId?: string, material?: string
 * }} SavedProject
 */

// 2D preview presets per label material: intensity is how much light gets
// through the label (film most, thick paper least), translucency how visible
// the LED hotspot stays, falloff how far the material scatters the light
/** @type {Record<string, { preview2dTranslucency: number, preview2dFalloff: number }>} */
export const PREVIEW_2D_PRESETS = {
  transparent: { preview2dTranslucency: 1.0, preview2dFalloff: 0.0 },
  'thin-paper': { preview2dTranslucency: 0.5, preview2dFalloff: 4.0 },
  'thick-paper': { preview2dTranslucency: 0.2, preview2dFalloff: 8.0 },
}

const presetOf = (/** @type {SavedProject} */ data) =>
  PREVIEW_2D_PRESETS[data.material ?? ''] ?? PREVIEW_2D_PRESETS.transparent

/**
 * migrations[n] upgrades saved data from version n to n + 1, in place.
 *
 * @type {((data: SavedProject) => void)[]}
 */
const migrations = [
  (data) => {
    // Labels used to store their own deckSlot, and stored the old global
    // defaults (10 / 24, black) as explicit overrides.
    if (!data.decks) data.decks = createDefaultDecks()
    const activeDeckId = data.activeDeckId || data.decks[0].id
    const deck = data.decks.find((d) => d.id === activeDeckId)
    data.labels.forEach((l) => {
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
    Object.assign(data, presetOf(data))
  },
  (data) => {
    // LED intensity now scales the whole LED output instead of being part of
    // the material presets, and the presets changed; reset both
    data.preview2dLedIntensity = 1
    Object.assign(data, presetOf(data))
  },
  (data) => {
    // The project keeps the drawings of its icons. An older one has none: the
    // app loads them once more, and then saves them
    data.icons = {}
  },
]

/**
 * Upgrades `data` to STATE_VERSION, in place.
 *
 * @param {SavedProject} data
 */
const migrateState = (data) => {
  for (let v = data.version || 0; v < STATE_VERSION; v++) migrations[v](data)
  data.version = STATE_VERSION
}

/**
 * Whether a value is an object like { key: value }.
 *
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

/**
 * A project is an object with a decks or a labels array; anything else
 * (an empty object, an array, a number) would silently reset the project.
 *
 * @param {unknown} data
 * @returns {data is Record<string, unknown>}
 */
export const isProjectObject = (data) =>
  isPlainObject(data) && (Array.isArray(data.decks) || Array.isArray(data.labels))

/**
 * The project in `text`, the content of a project file; throws if it is no JSON or holds no project.
 *
 * @param {string} text
 */
export const parseProject = (text) => {
  const data = JSON.parse(text)
  if (!isProjectObject(data)) throw new Error('Not a LocalDeck Label Studio project')
  return data
}

const MIN_DECK_SIZE = 1
const MAX_DECK_SIZE = 24

/**
 * A deck width or height: a whole number from MIN_DECK_SIZE to MAX_DECK_SIZE, or `fallback` for no number.
 *
 * @param {unknown} value
 * @param {number} fallback
 */
export const clampDeckSize = (value, fallback) => {
  const n = Number(value)
  if (value === null || value === '' || !Number.isFinite(n)) return fallback
  return Math.min(MAX_DECK_SIZE, Math.max(MIN_DECK_SIZE, Math.round(n)))
}

/**
 * The type of each setting; a setting of another type is dropped, so it keeps
 * the value it had, as a missing one does.
 *
 * @type {Record<keyof ProjectSettings, 'size' | 'number' | 'string' | 'boolean' | 'array'>}
 */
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

/**
 * @param {string} check - a type of SETTING_CHECKS
 * @param {unknown} value
 */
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

/**
 * An id as the app uses it: a non-empty string; numbers of generated files become strings.
 *
 * @param {unknown} value
 */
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
 * - icons holds only drawings that are safe to show (see iconDrawing.js)
 * - a setting of the wrong type is dropped (it keeps its current value)
 *
 * @param {Record<string, unknown>} project
 * @param {() => string} newId - makes an id for a label or deck that has none
 * @returns {Project}
 */
export const normalizeProject = (project, newId) => {
  // Shape first: the migrations expect arrays of objects
  project.labels = Array.isArray(project.labels) ? project.labels.filter(isPlainObject) : []
  const savedDecks = Array.isArray(project.decks) ? project.decks.filter(isPlainObject) : []
  if (savedDecks.length) project.decks = savedDecks
  else delete project.decks
  const data = /** @type {SavedProject} */ (project)

  /**
   * @param {unknown} id
   * @param {Set<string>} taken
   */
  const uniqueId = (id, taken) => {
    let result = toId(id)
    while (result === null || taken.has(result)) result = newId()
    taken.add(result)
    return result
  }

  // Before the migrations, which put labels on keys by their id
  /** @type {Set<string>} */
  const labelIds = new Set()
  data.labels.forEach((label) => {
    label.id = uniqueId(label.id, labelIds)
  })

  migrateState(data)

  /** @type {Set<string>} */
  const deckIds = new Set()
  const decks = data.decks?.length ? data.decks : createDefaultDecks()
  decks.forEach((deck) => {
    deck.id = uniqueId(deck.id, deckIds)
    if (typeof deck.name !== 'string') deck.name = 'Deck'
    deck.width = clampDeckSize(deck.width, 6)
    deck.height = clampDeckSize(deck.height, 4)
    /** @type {Record<string, string>} */
    const slots = {}
    if (isPlainObject(deck.slots)) {
      for (const [slotIdx, labelId] of Object.entries(deck.slots)) {
        const id = toId(labelId)
        if (/^\d+$/.test(slotIdx) && id !== null && labelIds.has(id)) slots[slotIdx] = id
      }
    }
    deck.slots = slots
  })
  data.decks = decks

  data.icons = Object.fromEntries(
    Object.entries(isPlainObject(data.icons) ? data.icons : {}).flatMap(([name, icon]) => {
      const drawing = cleanDrawing(icon)
      return drawing ? [[name, drawing]] : []
    }),
  )

  const activeDeckId = toId(data.activeDeckId)
  data.activeDeckId =
    activeDeckId !== null && deckIds.has(activeDeckId) ? activeDeckId : decks[0].id

  for (const [key, check] of Object.entries(SETTING_CHECKS)) {
    if (data[key] !== undefined && data[key] !== null && !isValidSetting(check, data[key]))
      delete data[key]
  }
  if (Array.isArray(data.printGrid))
    data.printGrid = data.printGrid.map((id) => (typeof id === 'string' ? id : null))
  if (Array.isArray(data.selectedPrintIds))
    data.selectedPrintIds = data.selectedPrintIds.filter((id) => typeof id === 'string')

  return /** @type {Project} */ (data)
}
