import { computed, shallowRef } from 'vue'
import { downloadTextFile } from './useProjectFile.js'
import { useStore } from './useStore.js'

const UNREADABLE_FILE_NAME = 'localdeck_labels_damaged.json'

/**
 * Opens the project saved in the browser when the app starts, and holds the
 * choices of the user if it can't be read (UnreadableProjectDialog.vue).
 */
export function useSavedProject() {
  const {
    loadState,
    unreadableProject,
    discardUnreadableProject,
    importProject,
    seedDefaultLabels,
    labels,
    selectedId,
  } = useStore()

  const isUnreadable = computed(() => unreadableProject.value !== null)
  // Whether the last file chosen instead of the unreadable project held no project
  const importFailed = shallowRef(false)

  const selectFirstLabel = () => {
    if (labels.value.length > 0 && !selectedId.value) selectedId.value = labels.value[0].id
  }

  /** A project with starter labels, also in place of an unreadable one. */
  const startNewProject = () => {
    discardUnreadableProject()
    seedDefaultLabels()
    selectFirstLabel()
  }

  const openSavedProject = () => {
    if (loadState()) selectFirstLabel()
    else if (!isUnreadable.value) startNewProject()
  }

  const downloadUnreadable = () => {
    if (unreadableProject.value !== null)
      downloadTextFile(unreadableProject.value, UNREADABLE_FILE_NAME)
  }

  /**
   * Opens a project file in place of the unreadable project, which stays if the file holds no project.
   *
   * @param {File} file
   */
  const importInstead = async (file) => {
    importFailed.value = false
    try {
      importProject(await file.text())
      selectFirstLabel()
    } catch (err) {
      console.error('Failed to import the project', err)
      importFailed.value = true
    }
  }

  return {
    isUnreadable,
    importFailed,
    openSavedProject,
    startNewProject,
    downloadUnreadable,
    importInstead,
  }
}
