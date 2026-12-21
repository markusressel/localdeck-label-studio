import { createSettings } from './store/settings.js'
import { createLabelsAndDecks } from './store/labelsAndDecks.js'
import { createPrintLayout } from './store/printLayout.js'
import { createPersistence } from './store/persistence.js'

/**
 * Create an independent store instance: all reactive app state, its derived
 * values, the actions on it, and autosave to `storage`.
 *
 * The parts live in ./store/: settings, labels and decks, the print layout,
 * and persistence (autosave, load, export and import).
 * The app uses one shared instance via useStore(); tests create their own.
 *
 * @param {object} [options]
 * @param {Storage} [options.storage] - where autosave reads and writes (default: localStorage)
 * @param {number} [options.saveDelay] - ms from a change to its autosave (default: AUTOSAVE_DELAY)
 * @param {Window|null} [options.lifecycleTarget] - saves a scheduled autosave when it hides or unloads (default: window)
 */
export function createStore({
  storage = globalThis.localStorage,
  saveDelay,
  lifecycleTarget,
} = {}) {
  const settings = createSettings()
  const labelsAndDecks = createLabelsAndDecks()
  const printLayout = createPrintLayout({
    labelWidth: settings.labelWidth,
    labelHeight: settings.labelHeight,
    decks: labelsAndDecks.decks,
    labels: labelsAndDecks.labels,
    labelsById: labelsAndDecks.labelsById,
    selectedId: labelsAndDecks.selectedId,
  })
  labelsAndDecks.onSlotsMoved(printLayout.moveKeyTicks)

  // Persisted settings, keyed by their name in the saved JSON. This map drives
  // save, load, export/import and autosave, so new settings only need adding here.
  // Loading sets them in this order: material must stay before the preview2d
  // values, which choosing a material resets to its preset.
  const persistedSettings = {
    width: settings.labelWidth,
    height: settings.labelHeight,
    material: settings.labelMaterial,
    globalLightColor: settings.globalLightColor,
    globalLightBrightness: settings.globalLightBrightness,
    globalLightEffect: settings.globalLightEffect,
    globalTextSize: settings.globalTextSize,
    globalTextColor: settings.globalTextColor,
    globalIconSize: settings.globalIconSize,
    globalIconColor: settings.globalIconColor,
    globalIconFlatten: settings.globalIconFlatten,
    globalBackgroundColor: settings.globalBackgroundColor,
    zoomLevel: settings.zoomLevel,
    deckPanelHeight: settings.deckPanelHeight,
    globalPanelHeight: settings.globalPanelHeight,
    darkRoom: settings.darkRoom,
    preview2dLedIntensity: settings.preview2dLedIntensity,
    preview2dTranslucency: settings.preview2dTranslucency,
    preview2dFalloff: settings.preview2dFalloff,
    selectedId: labelsAndDecks.selectedId,
    printFormat: printLayout.printFormat,
    printOffsetY: printLayout.printOffsetY,
    selectedPrintIds: printLayout.selectedPrintIds,
    printGrid: printLayout.printGrid,
  }

  const persistence = createPersistence({
    storage,
    saveDelay,
    lifecycleTarget,
    persistedSettings,
    decks: labelsAndDecks.decks,
    activeDeckId: labelsAndDecks.activeDeckId,
    labels: labelsAndDecks.labels,
  })

  return {
    ...settings,
    ...labelsAndDecks,
    ...printLayout,
    ...persistence,
  }
}

/** @type {ReturnType<typeof createStore> | null} */
let appStore = null

/** The app-wide store instance, created on first use. */
export function useStore() {
  if (!appStore) appStore = createStore()
  return appStore
}
