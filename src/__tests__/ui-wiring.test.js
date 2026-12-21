import { describe, it, expect, afterEach, vi } from 'vitest'
import { useStore } from '../composables/useStore.js'
import { useProjectFile, PROJECT_FILE_NAME } from '../composables/useProjectFile.js'
import { setDragGhost } from '../components/deckWorkspace/dragGhost.js'

describe('the Export button', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('downloads the project file', async () => {
    let blob
    vi.stubGlobal('URL', {
      createObjectURL: (b) => {
        blob = b
        return 'blob:project'
      },
      revokeObjectURL: () => {},
    })
    const clicked = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      clicked.push({ href: this.getAttribute('href'), download: this.download })
    })

    useProjectFile().exportData()

    expect(clicked).toEqual([{ href: 'blob:project', download: PROJECT_FILE_NAME }])
    expect(await blob.text()).toBe(useStore().exportProject())
  })
})

describe('the drag image', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the label text in the drag ghost', () => {
    document.body.innerHTML = '<div id="drag-ghost"><span id="drag-ghost-text">Label</span></div>'
    const setDragImage = vi.fn()
    setDragGhost({ dataTransfer: { setDragImage } }, 'Kitchen')
    expect(document.getElementById('drag-ghost-text').textContent).toBe('Kitchen')
    expect(setDragImage).toHaveBeenCalledWith(document.getElementById('drag-ghost'), 15, 15)
  })

  it('does nothing without the ghost element', () => {
    const setDragImage = vi.fn()
    setDragGhost({ dataTransfer: { setDragImage } }, 'Kitchen')
    expect(setDragImage).not.toHaveBeenCalled()
  })
})
