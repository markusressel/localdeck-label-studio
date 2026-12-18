import { ref, computed, watch, nextTick } from 'vue'
import { getKeyNumber } from '../../utils/keyNumber.js'
import { visibleSlotIndexes } from '../../utils/deck.js'

/**
 * The print view: paper, the places on the sheet, the list of labels that can
 * be printed (one entry per key) and which of them are on the sheet.
 *
 * @param {object} deps - of the other store parts: labelWidth, labelHeight, decks, labels, labelsById, selectedId
 */
export function createPrintLayout({ labelWidth, labelHeight, decks, labels, labelsById, selectedId }) {
  const previewMode = ref(false)
  const printFormat = ref('A4')
  const printZoom = ref(1)
  const printOffsetY = ref(0)
  const selectedPrintIds = ref([])
  const printGrid = ref([])

  const paperDimensions = computed(() => {
    if (printFormat.value === 'A4') return { w: 210, h: 297 }
    if (printFormat.value === 'A4-L') return { w: 297, h: 210 }
    return { w: 215.9, h: 279.4 }
  })

  const cols = computed(() => {
    const w = paperDimensions.value.w - 10
    return Math.floor(w / labelWidth.value)
  })
  const rows = computed(() => {
    const h = paperDimensions.value.h - 10
    return Math.floor(h / labelHeight.value)
  })
  const totalPrintSlots = computed(() => cols.value * rows.value)

  const printChecklistItems = computed(() => {
    const items = []
    const usedLabelIds = new Set()

    decks.value.forEach(deck => {
      visibleSlotIndexes(deck).forEach(slotIdx => {
        const labelId = deck.slots[slotIdx]
        const label = labelsById.value.get(labelId)
        if (label) {
          usedLabelIds.add(labelId)
          items.push({
            id: `deck-${deck.id}-slot-${slotIdx}`,
            labelId: label.id,
            label: label,
            groupId: `deck-${deck.id}`,
            category: deck.name || 'Deck',
            // only visible keys are listed, so each has a number
            hint: `Slot ${getKeyNumber(slotIdx, deck.width, deck.height)}`
          })
        }
      })
    })

    labels.value.forEach(label => {
      if (!usedLabelIds.has(label.id)) {
        items.push({
          id: `unused-${label.id}`,
          labelId: label.id,
          label: label,
          groupId: 'library',
          category: 'Library (Unused)',
          hint: ''
        })
      }
    })

    return items
  })

  const explicitlyPrintedLabels = computed(() => {
    const selected = new Set(selectedPrintIds.value)
    return printChecklistItems.value.filter(item => selected.has(item.id))
  })

  const checklistItemsById = computed(() => new Map(printChecklistItems.value.map(item => [item.id, item])))

  // The label of a print entry (a printGrid place), or null
  const getLabelByOccurrenceId = (id) => checklistItemsById.value.get(id)?.label ?? null

  // Fit printGrid to the sheet, clear places of entries that are no longer
  // printed, and put newly ticked entries on the first free places
  const syncPrintGrid = () => {
    if (printGrid.value.length !== totalPrintSlots.value) {
      const newGrid = new Array(totalPrintSlots.value).fill(null)
      for (let i = 0; i < Math.min(printGrid.value.length, totalPrintSlots.value); i++) newGrid[i] = printGrid.value[i]
      printGrid.value = newGrid
    }

    const validIds = new Set(explicitlyPrintedLabels.value.map(item => item.id))
    for (let i = 0; i < printGrid.value.length; i++) {
      if (printGrid.value[i] && !validIds.has(printGrid.value[i])) printGrid.value[i] = null
    }

    const existingIds = new Set(printGrid.value.filter(Boolean))
    let pointer = 0
    explicitlyPrintedLabels.value.forEach(item => {
      if (!existingIds.has(item.id)) {
        while (pointer < printGrid.value.length && printGrid.value[pointer] !== null) pointer++
        if (pointer < printGrid.value.length) printGrid.value[pointer] = item.id
      }
    })
  }

  // Only the printed entries and their order matter, not the content of their
  // labels: a deep watch would run on every edit of a label
  watch(() => explicitlyPrintedLabels.value.map(item => item.id).join('\n'), syncPrintGrid)
  watch([printFormat, labelWidth, labelHeight], syncPrintGrid)

  const printLabels = async () => {
    selectedId.value = null
    await nextTick()
    window.print()
  }

  return {
    previewMode,
    printFormat,
    printZoom,
    printOffsetY,
    selectedPrintIds,
    printGrid,
    paperDimensions,
    cols,
    rows,
    totalPrintSlots,
    printChecklistItems,
    explicitlyPrintedLabels,
    getLabelByOccurrenceId,
    syncPrintGrid,
    printLabels
  }
}
