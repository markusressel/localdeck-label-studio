import { shallowRef } from 'vue'
import { useStore } from './useStore.js'
import { parseProject } from '../utils/projectFormat.js'

export const PROJECT_FILE_NAME = 'localdeck_labels.json'

/**
 * Offers `text` as a download named `fileName`.
 *
 * @param {string} text
 * @param {string} fileName
 */
export const downloadTextFile = (text, fileName, type = 'application/json') => {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Revoke later: some browsers start the download only after click() returns
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

/**
 * The Import and Export buttons of the header: the file input, reading the
 * chosen file, and downloading the project file. An import replaces the
 * project, so the file waits in `pendingImport` until the user confirms it. The store does the rest (loadStateFromObject, exportProject).
 *
 * @param {Readonly<import('vue').ShallowRef<HTMLInputElement | null>>} [fileInputRef] - the hidden <input type="file"> that Import opens
 */
export function useProjectFile(fileInputRef) {
  const { loadStateFromObject, exportProject } = useStore()

  // The project of the chosen file, until the user decides about it
  const pendingImport = shallowRef(/** @type {Record<string, unknown> | null} */ (null))
  // Whether the last chosen file held no project
  const importFailed = shallowRef(false)

  const triggerImport = () => {
    importFailed.value = false
    fileInputRef?.value?.click()
  }

  const confirmImport = () => {
    const project = pendingImport.value
    pendingImport.value = null
    if (project) loadStateFromObject(project)
  }

  const cancelImport = () => {
    pendingImport.value = null
  }

  /**
   * The change handler of the file input.
   *
   * @param {Event} event
   */
  const importData = async (event) => {
    const input = /** @type {HTMLInputElement} */ (event.target)
    const file = input.files?.[0]
    if (!file) return
    try {
      pendingImport.value = parseProject(await file.text())
      importFailed.value = false
    } catch (err) {
      console.error('Failed to import the project', err)
      importFailed.value = true
    } finally {
      // Lets the same file be chosen again
      input.value = ''
    }
  }

  const exportData = () => downloadTextFile(exportProject(), PROJECT_FILE_NAME)

  return {
    triggerImport,
    importData,
    exportData,
    pendingImport,
    importFailed,
    confirmImport,
    cancelImport,
  }
}
