import { ref } from 'vue'
import { useStore } from './useStore.js'

export const PROJECT_FILE_NAME = 'localdeck_labels.json'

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
 * chosen file and downloading the project file. The store does the rest
 * (importProject, exportProject).
 */
export function useProjectFile() {
  const { importProject, exportProject } = useStore()

  // Template ref of the hidden <input type="file">
  const fileInput = ref(null)

  const triggerImport = () => fileInput.value?.click()

  // change handler of the file input
  const importData = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      importProject(await file.text())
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
