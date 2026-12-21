import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useStore } from './useStore.js'
import { moveLabels, parseMovePayload } from '../utils/printGrid.js'

const MM_TO_PX = 96 / 25.4
const MIN_ZOOM = 0.3
const MAX_ZOOM = 4

/**
 * Interaction state of the print sheet: panning, wheel zoom, box selection and
 * dragging labels between print slots. Local to PrintWorkspace; only the
 * resulting layout (printGrid, printZoom) lives in the global store.
 */
export function usePrintCanvas() {
  const {
    previewMode,
    activeDeckId,
    selectedPrintIds,
    printChecklistItems,
    printGrid,
    printZoom,
    paperDimensions,
    cols,
    rows,
    syncPrintGrid
  } = useStore()

  // Template refs
  const previewContentRef = ref(null)
  const paperSheetRef = ref(null)

  const printDragTarget = ref(null)
  const selectedPrintSlots = ref(new Set())
  const printSelectionBox = ref(null)

  const spacePressed = ref(false)
  const isPanning = ref(false)
  const panStart = ref({ x: 0, y: 0 })
  const scrollStart = ref({ x: 0, y: 0 })
  const isBoxSelecting = ref(false)
  const boxSelectStart = ref({ x: 0, y: 0 })

  // Space pans only in the open print view, and only while nothing else has
  // the focus (the page itself or the canvas): a focused button, checkbox or
  // field keeps its Space
  const onKeyDown = (e) => {
    if (e.code !== 'Space' || !previewMode.value) return
    const target = e.target
    const onCanvas = target === document.body || target === document.documentElement ||
      previewContentRef.value?.contains(target)
    if (!onCanvas) return
    e.preventDefault()
    spacePressed.value = true
  }
  const onKeyUp = (e) => {
    if (e.code === 'Space') spacePressed.value = false
  }
  // Switching to another window swallows the keyup
  const onWindowBlur = () => {
    spacePressed.value = false
  }
  // Printing needs the sheet scrolled to the origin; restore the view afterwards.
  // The selection is cleared, so its highlight can't end up on paper
  let scrollBeforePrint = null
  const onBeforePrint = () => {
    selectedPrintSlots.value = new Set()
    const el = previewContentRef.value
    if (!el) return
    scrollBeforePrint = { left: el.scrollLeft, top: el.scrollTop }
    el.scrollTop = 0
    el.scrollLeft = 0
  }
  const onAfterPrint = () => {
    const el = previewContentRef.value
    if (!el || !scrollBeforePrint) return
    el.scrollLeft = scrollBeforePrint.left
    el.scrollTop = scrollBeforePrint.top
    scrollBeforePrint = null
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onWindowBlur)
    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onAfterPrint)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onWindowBlur)
    window.removeEventListener('beforeprint', onBeforePrint)
    window.removeEventListener('afterprint', onAfterPrint)
    stopTracking()
  })

  // Zoom so the whole sheet fits the visible area, then scroll it to the center
  const fitSheetToView = () => {
    const el = previewContentRef.value
    if (!el) return
    const margin = 96 // px around the sheet: container padding plus some breathing room
    const sheetW = paperDimensions.value.w * MM_TO_PX
    const sheetH = paperDimensions.value.h * MM_TO_PX
    const fit = Math.min((el.clientWidth - margin) / sheetW, (el.clientHeight - margin) / sheetH)
    printZoom.value = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(fit * 100) / 100))
  }

  const centerSheet = () => {
    const el = previewContentRef.value
    if (!el) return
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
  }

  // Entering print preview: default to printing the active deck, then fit and center the sheet
  watch(previewMode, async (newVal) => {
    if (newVal && selectedPrintIds.value.length === 0) {
      selectedPrintIds.value = printChecklistItems.value.filter(item => item.groupId === `deck-${activeDeckId.value}`).map(item => item.id)
    }
    if (newVal) {
      syncPrintGrid()
      await nextTick() // sidebars rendered, so the visible area has its final size
      fitSheetToView()
      await nextTick() // sheet re-rendered at the new zoom
      // Wait for the browser to lay out the new sizes before measuring scroll extents
      requestAnimationFrame(centerSheet)
    }
  })

  const onPrintDragStart = (e, labelId, slotIndex) => {
    if (!selectedPrintSlots.value.has(slotIndex)) {
      selectedPrintSlots.value = new Set([slotIndex])
    }

    const anchorCol = slotIndex % cols.value
    const anchorRow = Math.floor(slotIndex / cols.value)

    const payload = []
    selectedPrintSlots.value.forEach(idx => {
      payload.push({
        id: printGrid.value[idx],
        sourceIdx: idx,
        dc: (idx % cols.value) - anchorCol,
        dr: Math.floor(idx / cols.value) - anchorRow
      })
    })
    e.dataTransfer.setData('application/json', JSON.stringify(payload))
  }

  const onPrintDrop = (e, targetIndex) => {
    printDragTarget.value = null
    const payload = parseMovePayload(e.dataTransfer.getData('application/json'), printGrid.value)
    if (!payload) return

    printGrid.value = moveLabels(printGrid.value, payload, targetIndex, cols.value, rows.value)
    selectedPrintSlots.value = new Set()
  }

  // A drag that ends outside a place (or is cancelled) leaves no highlight
  const onPrintDragEnd = () => {
    printDragTarget.value = null
  }

  // Panning and box selection follow the mouse on the whole window, so they
  // go on outside the canvas and end wherever the button is released
  const startTracking = () => {
    window.addEventListener('mousemove', doPanOrSelect)
    window.addEventListener('mouseup', endPanOrSelect)
  }
  const stopTracking = () => {
    window.removeEventListener('mousemove', doPanOrSelect)
    window.removeEventListener('mouseup', endPanOrSelect)
  }

  // The places with a label, in unscaled sheet coordinates, measured once
  // when a box selection starts (the sheet doesn't change during it). Taken
  // from the rendered places, so padding and print offset can't drift from the box
  let slotRects = []
  let selectionBefore = new Set()
  const measureSlots = (sheetRect) => {
    const zoom = printZoom.value
    slotRects = []
    paperSheetRef.value.querySelectorAll('.print-grid-slot').forEach((slot, i) => {
      if (!printGrid.value[i]) return
      const s = slot.getBoundingClientRect()
      slotRects.push({
        index: i,
        x: (s.left - sheetRect.left) / zoom,
        y: (s.top - sheetRect.top) / zoom,
        w: s.width / zoom,
        h: s.height / zoom
      })
    })
  }

  const startPanOrSelect = (e) => {
    // A click on the canvas takes the focus from a button or field, so Space
    // pans afterwards (preventDefault below would keep the focus where it was)
    const focused = /** @type {HTMLElement | null} */ (document.activeElement)
    if (focused && focused !== document.body) focused.blur?.()

    if (e.button === 1 || (e.button === 0 && spacePressed.value)) {
      e.preventDefault() // no autoscroll (middle button), no text selection
      isPanning.value = true
      panStart.value = { x: e.clientX, y: e.clientY }
      if (previewContentRef.value) {
        scrollStart.value = { x: previewContentRef.value.scrollLeft, y: previewContentRef.value.scrollTop }
      }
      startTracking()
      return
    }

    const isLabel = e.target.closest('.label-insert') || e.target.closest('.scale-wrapper')

    if (e.button === 0) {
      if (isLabel && !e.shiftKey) return // Let native drag handle this

      if (!paperSheetRef.value) return
      e.preventDefault() // prevent native drag and text selection
      isBoxSelecting.value = true
      const rect = paperSheetRef.value.getBoundingClientRect()
      measureSlots(rect)
      const relX = (e.clientX - rect.left) / printZoom.value
      const relY = (e.clientY - rect.top) / printZoom.value
      boxSelectStart.value = { x: relX, y: relY }
      printSelectionBox.value = { x: relX, y: relY, w: 0, h: 0 }
      // Shift adds the labels in the box to those already selected
      selectionBefore = e.shiftKey ? new Set(selectedPrintSlots.value) : new Set()
      selectedPrintSlots.value = new Set(selectionBefore)
      startTracking()
    }
  }

  const doPanOrSelect = (e) => {
    if (isPanning.value && previewContentRef.value) {
      const dx = e.clientX - panStart.value.x
      const dy = e.clientY - panStart.value.y
      previewContentRef.value.scrollLeft = scrollStart.value.x - dx
      previewContentRef.value.scrollTop = scrollStart.value.y - dy
    } else if (isBoxSelecting.value && paperSheetRef.value) {
      const rect = paperSheetRef.value.getBoundingClientRect()
      const relX = (e.clientX - rect.left) / printZoom.value
      const relY = (e.clientY - rect.top) / printZoom.value
      const minX = Math.min(boxSelectStart.value.x, relX)
      const maxX = Math.max(boxSelectStart.value.x, relX)
      const minY = Math.min(boxSelectStart.value.y, relY)
      const maxY = Math.max(boxSelectStart.value.y, relY)
      printSelectionBox.value = { x: minX, y: minY, w: maxX - minX, h: maxY - minY }

      const newSelection = new Set(selectionBefore)
      for (const s of slotRects) {
        if (minX < s.x + s.w && maxX > s.x && minY < s.y + s.h && maxY > s.y) newSelection.add(s.index)
      }
      selectedPrintSlots.value = newSelection
    }
  }

  const endPanOrSelect = () => {
    stopTracking()
    slotRects = []
    isPanning.value = false
    isBoxSelecting.value = false
    printSelectionBox.value = null
  }

  const handleZoom = (e) => {
    e.preventDefault()
    if (!previewContentRef.value || !paperSheetRef.value) return

    const oldZoom = printZoom.value
    const zoomStep = 0.1
    const delta = e.deltaY < 0 ? zoomStep : -zoomStep
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, oldZoom + delta))
    if (newZoom === oldZoom) return

    const paperRect = paperSheetRef.value.getBoundingClientRect()
    const paperX = (e.clientX - paperRect.left) / oldZoom
    const paperY = (e.clientY - paperRect.top) / oldZoom

    printZoom.value = newZoom
    nextTick(() => {
      // Keep the paper point under the cursor fixed while zooming
      const newPaperRect = paperSheetRef.value.getBoundingClientRect()
      previewContentRef.value.scrollLeft += newPaperRect.left + (paperX * newZoom) - e.clientX
      previewContentRef.value.scrollTop += newPaperRect.top + (paperY * newZoom) - e.clientY
    })
  }

  return {
    previewContentRef,
    paperSheetRef,
    printDragTarget,
    selectedPrintSlots,
    printSelectionBox,
    onPrintDragStart,
    onPrintDrop,
    onPrintDragEnd,
    startPanOrSelect,
    handleZoom
  }
}
