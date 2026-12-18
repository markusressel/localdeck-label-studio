import { ref } from 'vue'
import { useStore } from './useStore.js'
import { parseProject } from '../utils/projectFormat.js'

export const PROJECT_FILE_NAME = 'localdeck_labels.json'

export const IMPORT_CONFIRMATION =
  'The imported file replaces your project: its labels, decks and settings. ' +
  'Export your project first if you want to keep it.\n\nReplace your project?'

/** Offers `text` as a download named `fileName`. */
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
 * chosen file, asking before it replaces the project, and downloading the
 * project file. The store does the rest (loadStateFromObject, exportProject).
 */
export function useProjectFile() {
  const { loadStateFromObject, exportProject } = useStore()

  // Template ref of the hidden <input type="file">
  const fileInput = ref(null)

  const triggerImport = () => fileInput.value?.click()

  // change handler of the file input
  const importData = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      const project = parseProject(await file.text())
      // The import replaces the whole project, so ask first; a file that is
      // no project doesn't get this far
      if (confirm(IMPORT_CONFIRMATION)) loadStateFromObject(project)
    } catch (err) {
      console.error('Failed to import the project', err)
      alert('Invalid JSON file')
    } finally {
      // Lets the same file be chosen again
      input.value = ''
    }
  }

  const exportData = () => downloadTextFile(exportProject(), PROJECT_FILE_NAME)

  return { fileInput, triggerImport, importData, exportData }
}
