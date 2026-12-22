/** @import { Deck, Label, ProjectSettings } from '../../types.js' */

import { ref, shallowRef, watch } from 'vue'
import {
  STATE_VERSION,
  isProjectObject,
  normalizeProject,
  parseProject,
} from '../../utils/projectFormat.js'
import { generateId } from '../../utils/ids.js'

const STORAGE_KEY = 'localdeck-labels'
export const AUTOSAVE_DELAY = 500

/**
 * Saving and loading the project: autosave to `storage`, and the project file
 * of Export and Import as text. No DOM work here: App.vue reads and downloads
 * the files (composables/useProjectFile.js).
 *
 * @param {object} deps
 * @param {Storage} deps.storage - where autosave reads and writes
 * @param {Record<keyof ProjectSettings, import('vue').Ref<unknown>>} deps.persistedSettings - the saved settings by their key in the saved JSON: { key: ref }
 * @param {import('vue').Ref<Deck[]>} deps.decks
 * @param {import('vue').Ref<string>} deps.activeDeckId
 * @param {import('vue').Ref<Label[]>} deps.labels
 * @param {number} [deps.saveDelay] - ms from a change to its autosave; 0 saves at once
 * @param {Window | null} [deps.lifecycleTarget] - saves a scheduled autosave when this window hides or unloads
 */
export function createPersistence({
  storage,
  persistedSettings,
  decks,
  activeDeckId,
  labels,
  saveDelay = AUTOSAVE_DELAY,
  lifecycleTarget = globalThis.window,
}) {
  const settingKeys = /** @type {(keyof ProjectSettings)[]} */ (Object.keys(persistedSettings))

  /**
   * Replaces the whole project, labels included; throws and changes nothing if
   * `data` is not a project. Migrates and repairs `data` in place
   * (normalizeProject), so the rest of the app can rely on its shape.
   * Returns whether the project has labels.
   *
   * @param {unknown} data
   */
  const loadStateFromObject = (data) => {
    if (!isProjectObject(data)) throw new Error('Not a LocalDeck Label Studio project')
    const project = normalizeProject(data, generateId)
    for (const key of settingKeys) {
      const value = project[key]
      if (value !== undefined && value !== null) persistedSettings[key].value = value
    }
    decks.value = project.decks
    activeDeckId.value = project.activeDeckId
    labels.value = project.labels
    unreadableProject.value = null
    return labels.value.length > 0
  }

  // The saved text that loadState() could not read. While it is set, autosave is
  // off: the text stays in the storage until the user decides what happens to it.
  const unreadableProject = shallowRef(/** @type {string | null} */ (null))

  // Returns whether a saved project was loaded; false means a first run, or
  // unreadable data (see unreadableProject). A saved project without labels
  // counts as loaded, so deleted labels don't come back.
  const loadState = () => {
    const saved = storage.getItem(STORAGE_KEY)
    if (!saved) return false
    try {
      loadStateFromObject(JSON.parse(saved))
      return true
    } catch (e) {
      console.error('Failed to load saved labels', e)
      unreadableProject.value = saved
      return false
    }
  }

  /** Gives up the unreadable project: the next save overwrites it. */
  const discardUnreadableProject = () => {
    unreadableProject.value = null
  }

  const getStateObject = () => ({
    version: STATE_VERSION,
    decks: decks.value,
    activeDeckId: activeDeckId.value,
    ...Object.fromEntries(
      Object.entries(persistedSettings).map(([key, setting]) => [key, setting.value]),
    ),
    labels: labels.value,
  })

  /** The project file of Export, as JSON text. */
  const exportProject = () => JSON.stringify(getStateObject(), null, 2)

  /**
   * Replaces the project with the one in `text`, the content of a project file.
   * Throws, and changes nothing, if `text` is not JSON or holds no project.
   * Returns whether the imported project has labels.
   */
  const importProject = (/** @type {string} */ text) => loadStateFromObject(parseProject(text))

  // True while the last autosave failed, e.g. when big pictures exceed the
  // browser's storage quota; the app shows a warning until a save succeeds
  const saveFailed = ref(false)

  // Saves now, also a scheduled save
  const saveState = () => {
    if (pendingSave !== null) clearTimeout(pendingSave)
    pendingSave = null
    if (unreadableProject.value !== null) return
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(getStateObject()))
      saveFailed.value = false
    } catch (e) {
      console.error('Failed to save the project', e)
      saveFailed.value = true
    }
  }

  // Autosave: a change schedules one save after `saveDelay` ms, and further
  // changes until then go into the same save. So typing or dragging a slider
  // doesn't write the whole project, pictures included, on every step, but
  // still saves at least every `saveDelay` ms while it goes on.
  /** @type {ReturnType<typeof setTimeout> | null} */
  let pendingSave = null

  const scheduleSave = () => {
    if (saveDelay <= 0) return saveState()
    if (pendingSave === null) pendingSave = setTimeout(saveState, saveDelay)
  }

  // Saves a scheduled save now; does nothing if none is scheduled
  const flushSave = () => {
    if (pendingSave !== null) saveState()
  }

  watch([decks, activeDeckId, labels, ...Object.values(persistedSettings)], scheduleSave, {
    deep: true,
  })

  // Closing or reloading the page, or leaving the tab (the last moment that
  // mobile browsers report reliably), saves what is still scheduled
  if (lifecycleTarget) {
    lifecycleTarget.addEventListener('pagehide', flushSave)
    lifecycleTarget.addEventListener('beforeunload', flushSave)
    lifecycleTarget.document?.addEventListener('visibilitychange', () => {
      if (lifecycleTarget.document.visibilityState === 'hidden') flushSave()
    })
  }

  return {
    loadState,
    unreadableProject,
    discardUnreadableProject,
    saveState,
    flushSave,
    saveFailed,
    loadStateFromObject,
    getStateObject,
    exportProject,
    importProject,
  }
}
