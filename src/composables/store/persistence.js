import { ref, watch } from 'vue'
import { STATE_VERSION, isProjectObject, normalizeProject } from '../../utils/projectFormat.js'
import { generateId } from '../../utils/ids.js'

export const STORAGE_KEY = 'localdeck-labels'

/**
 * Saving and loading the project: autosave to `storage`, and the project file
 * of Export and Import as text. No DOM work here: App.vue reads and downloads
 * the files (composables/useProjectFile.js).
 *
 * @param {object} deps
 * @param {Storage} deps.storage - where autosave reads and writes
 * @param {object} deps.persistedSettings - the saved settings by their key in the saved JSON: { key: ref }
 * @param {object} deps.decks, deps.activeDeckId, deps.labels - refs of the project
 */
export function createPersistence({ storage, persistedSettings, decks, activeDeckId, labels }) {
  // Replaces the whole project, labels included; throws and changes nothing if
  // `data` is not a project. Migrates and repairs `data` in place
  // (normalizeProject), so the rest of the app can rely on its shape.
  // Returns whether the project has labels.
  const loadStateFromObject = (data) => {
    if (!isProjectObject(data)) throw new Error('Not a LocalDeck Label Studio project')
    normalizeProject(data, generateId)
    for (const [key, setting] of Object.entries(persistedSettings)) {
      if (data[key] !== undefined && data[key] !== null) setting.value = data[key]
    }
    decks.value = data.decks
    activeDeckId.value = data.activeDeckId
    labels.value = data.labels
    return labels.value.length > 0
  }

  // Returns whether a saved project was loaded; false means a first run (or
  // unreadable data), which App.vue fills with starter labels. A saved project
  // without labels counts as loaded, so deleted labels don't come back.
  const loadState = () => {
    const saved = storage.getItem(STORAGE_KEY)
    if (!saved) return false
    try {
      loadStateFromObject(JSON.parse(saved))
      return true
    } catch (e) {
      console.error('Failed to load saved labels', e)
      return false
    }
  }

  const getStateObject = () => ({
    version: STATE_VERSION,
    decks: decks.value,
    activeDeckId: activeDeckId.value,
    ...Object.fromEntries(Object.entries(persistedSettings).map(([key, setting]) => [key, setting.value])),
    labels: labels.value
  })

  /** The project file of Export, as JSON text. */
  const exportProject = () => JSON.stringify(getStateObject(), null, 2)

  /**
   * Replaces the project with the one in `text`, the content of a project file.
   * Throws, and changes nothing, if `text` is not JSON or holds no project.
   * Returns whether the imported project has labels.
   */
  const importProject = (text) => loadStateFromObject(JSON.parse(text))

  // True while the last autosave failed, e.g. when big pictures exceed the
  // browser's storage quota; the app shows a warning until a save succeeds
  const saveFailed = ref(false)

  const saveState = () => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(getStateObject()))
      saveFailed.value = false
    } catch (e) {
      console.error('Failed to save the project', e)
      saveFailed.value = true
    }
  }

  watch([decks, activeDeckId, labels, ...Object.values(persistedSettings)], saveState, { deep: true })

  return {
    loadState,
    saveState,
    saveFailed,
    loadStateFromObject,
    getStateObject,
    exportProject,
    importProject
  }
}
