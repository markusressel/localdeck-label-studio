/** @import { Deck, Label, Project, ProjectSettings } from '../../types.js' */

import { nextTick, ref, shallowRef, watch } from 'vue'
import {
  STATE_VERSION,
  isProjectObject,
  normalizeProject,
  parseProject,
} from '../../utils/projectFormat.js'
import { generateId } from '../../utils/ids.js'

/** @typedef {Partial<Record<keyof ProjectSettings, import('vue').Ref<any>>>} SettingRefs */

const STORAGE_KEY = 'localdeck-labels'
export const AUTOSAVE_DELAY = 500

/**
 * Saving and loading the project: autosave to `storage`, and the project file
 * of Export and Import as text. No DOM work here: App.vue reads and downloads
 * the files (composables/useProjectFile.js).
 *
 * @param {object} deps
 * @param {Storage} deps.storage - where autosave reads and writes
 * @param {SettingRefs} deps.projectSettings - the saved settings by their key in the saved JSON: { key: ref }
 * @param {SettingRefs} deps.viewSettings - the saved settings that each browser tab has for itself, by their key
 * @param {Readonly<import('vue').Ref<Project['icons']>>} deps.projectIcons - the drawings of the icons on the labels
 * @param {(icons: Project['icons']) => void} deps.takeIcons - gets the drawings of a project that is opened
 * @param {() => void} deps.beforeReceive - called before the project of another browser tab replaces this one
 * @param {import('vue').Ref<Deck[]>} deps.decks
 * @param {import('vue').Ref<string>} deps.activeDeckId
 * @param {import('vue').Ref<Label[]>} deps.labels
 * @param {number} [deps.saveDelay] - ms from a change to its autosave; 0 saves at once
 * @param {Window | null} [deps.lifecycleTarget] - saves a scheduled autosave when this window hides or unloads
 */
export function createPersistence({
  storage,
  projectSettings,
  viewSettings,
  projectIcons,
  takeIcons,
  beforeReceive,
  decks,
  activeDeckId,
  labels,
  saveDelay = AUTOSAVE_DELAY,
  lifecycleTarget = globalThis.window,
}) {
  const persistedSettings = { ...projectSettings, ...viewSettings }

  /**
   * Puts a project into the app.
   *
   * @param {Project} project
   * @param {SettingRefs} settings - the settings to take from it; a missing one keeps its value
   */
  const applyProject = (project, settings) => {
    for (const [key, setting] of Object.entries(settings)) {
      const value = project[/** @type {keyof ProjectSettings} */ (key)]
      if (value !== undefined && value !== null) setting.value = value
    }
    takeIcons(project.icons)
    decks.value = project.decks
    labels.value = project.labels
  }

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
    applyProject(project, persistedSettings)
    activeDeckId.value = project.activeDeckId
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
    icons: projectIcons.value,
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
    if (isReceiving) return
    if (saveDelay <= 0) return saveState()
    if (pendingSave === null) pendingSave = setTimeout(saveState, saveDelay)
  }

  // Saves a scheduled save now; does nothing if none is scheduled
  const flushSave = () => {
    if (pendingSave !== null) saveState()
  }

  watch(
    [decks, activeDeckId, labels, projectIcons, ...Object.values(persistedSettings)],
    scheduleSave,
    {
      deep: true,
    },
  )

  // Whether another tab changed the project, and this tab took the change over
  const changedInOtherTab = ref(false)
  // True while the project of another tab is put into this one: it is saved already.
  // Saving it again would start an endless exchange between the tabs
  let isReceiving = false

  /**
   * Whether what the tabs share differs. A setting that `before` doesn't have yet is no difference: the first save of
   * an older project adds it.
   *
   * @param {Record<string, unknown>} before
   * @param {Record<string, unknown>} after
   */
  const isChanged = (before, after) =>
    ['labels', 'decks', ...Object.keys(projectSettings)].some(
      (key) =>
        before[key] !== undefined && JSON.stringify(before[key]) !== JSON.stringify(after[key]),
    )

  const readProject = (/** @type {string} */ text) =>
    normalizeProject(parseProject(text), generateId)

  /**
   * Another tab saved the project. Both tabs save to the same place, so without this the
   * tab that saves last would silently undo the work in the other one. What only this tab
   * has comes back with undo.
   *
   * @param {string | null} [previous] - what was saved before
   */
  const receiveProject = (previous) => {
    const saved = storage.getItem(STORAGE_KEY)
    if (!saved) return
    try {
      if (unreadableProject.value !== null) {
        loadStateFromObject(parseProject(saved))
        return
      }
      const project = readProject(saved)
      if (!isChanged(project, getStateObject())) return
      // The other tab saved only its view: a change here that is not saved yet must stay
      if (previous && !isChanged(readProject(previous), project)) return
      if (pendingSave !== null) clearTimeout(pendingSave)
      pendingSave = null
      isReceiving = true
      beforeReceive()
      applyProject(project, projectSettings)
      if (!decks.value.some((deck) => deck.id === activeDeckId.value))
        activeDeckId.value = project.activeDeckId
      changedInOtherTab.value = true
      nextTick(() => {
        isReceiving = false
      })
    } catch (e) {
      console.error('Failed to read the project of another tab', e)
    }
  }

  // Closing or reloading the page, or leaving the tab (the last moment that
  // mobile browsers report reliably), saves what is still scheduled
  if (lifecycleTarget) {
    lifecycleTarget.addEventListener('pagehide', flushSave)
    lifecycleTarget.addEventListener('beforeunload', flushSave)
    lifecycleTarget.document?.addEventListener('visibilitychange', () => {
      if (lifecycleTarget.document.visibilityState === 'hidden') flushSave()
    })
    // Only the other tabs get this event, not the one that saved
    lifecycleTarget.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) receiveProject(e.oldValue)
    })
    // A page that comes back with the Back button missed the events
    lifecycleTarget.addEventListener('pageshow', (e) => {
      if (e.persisted) receiveProject()
    })
  }

  return {
    loadState,
    unreadableProject,
    discardUnreadableProject,
    saveState,
    flushSave,
    saveFailed,
    changedInOtherTab,
    loadStateFromObject,
    getStateObject,
    exportProject,
    importProject,
  }
}
