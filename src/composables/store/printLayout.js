/** @import { Ref } from 'vue' */
/** @import { Deck, Label, MovedLabel, PrintEntry, PrintPlaces } from '../../types.js' */

import { ref, computed, watch, nextTick } from 'vue'
import { getKeyNumber } from '../../utils/keyNumber.js'
import { visibleSlotIndexes } from '../../utils/deck.js'
import { paperFormat, fitCount, moveLabels } from '../../utils/printGrid.js'

/**
 * The print view: paper, the places on the sheet, the list of labels that can
 * be printed (one entry per key) and which of them are on the sheet.
 *
 * @param {object} deps - of the other store parts
 * @param {Ref<number>} deps.labelWidth
 * @param {Ref<number>} deps.labelHeight
 * @param {Ref<Deck[]>} deps.decks
 * @param {Ref<Label[]>} deps.labels
 * @param {Readonly<Ref<Map<string, Label>>>} deps.labelsById
 * @param {Ref<string | null>} deps.selectedId
 */
export function createPrintLayout({
  labelWidth,
  labelHeight,
  decks,
  labels,
  labelsById,
  selectedId,
}) {
  const previewMode = ref(false)
  const printFormat = ref('A4')
  const printZoom = ref(1)
  const printOffsetY = ref(0)
  /** @type {Ref<string[]>} */
  const selectedPrintIds = ref([])
  /** @type {Ref<PrintPlaces>} */
  const printGrid = ref([])

  const paperDimensions = computed(() => {
    const { w, h } = paperFormat(printFormat.value)
    return { w, h }
  })

  // The sheet has a margin of 5 mm on each side (padding of .paper-sheet).
  // The top margin of the printer moves the labels down, so the rows that
  // would pass the bottom margin are not on the sheet
  const cols = computed(() => fitCount(paperDimensions.value.w - 10, labelWidth.value))
  const rows = computed(() => {
    const h = paperDimensions.value.h - 10 - (Number(printOffsetY.value) || 0)
    return fitCount(h, labelHeight.value)
  })
  const totalPrintSlots = computed(() => cols.value * rows.value)

  const printChecklistItems = computed(() => {
    /** @type {PrintEntry[]} */
    const items = []
    const usedLabelIds = new Set()

    decks.value.forEach((deck) => {
      visibleSlotIndexes(deck).forEach((slotIdx) => {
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
            hint: `Slot ${getKeyNumber(slotIdx, deck.width, deck.height)}`,
          })
        }
      })
    })

    labels.value.forEach((label) => {
      if (!usedLabelIds.has(label.id)) {
        items.push({
          id: `unused-${label.id}`,
          labelId: label.id,
          label: label,
          groupId: 'library',
          category: 'Library (Unused)',
          hint: '',
        })
      }
    })

    return items
  })

  const checklistItemsById = computed(
    () => new Map(printChecklistItems.value.map((item) => [item.id, item])),
  )

  // A tick belongs to an entry of the list: a key of a deck (deck-<id>-slot-<n>)
  // or a label in the library (unused-<id>). Ticks of entries that are gone are
  // dropped, or a label put on that key later would be ticked at once:
  // - a key of a removed deck, or a key that holds no label any more (its
  //   label was removed or moved away). A key hidden by making its deck
  //   smaller keeps its label, and its tick, for when the deck grows again.
  // - a library entry whose label was removed or is now on a visible key.
  const isStaleTick = (/** @type {string} */ id) => {
    const key = /^deck-(.+)-slot-(\d+)$/.exec(id)
    if (key) {
      const deck = decks.value.find((d) => d.id === key[1])
      const labelId = deck?.slots?.[key[2]]
      return !labelId || !labelsById.value.has(labelId)
    }
    const unused = /^unused-(.+)$/.exec(id)
    if (unused) return !labelsById.value.has(unused[1]) || !checklistItemsById.value.has(id)
    return false
  }
  /**
   * Keys of a deck moved to other slots (a resized deck, see resizeDeck): their
   * ticks and places on the sheet follow them, so a hidden key keeps its tick.
   *
   * @param {string} deckId
   * @param {Record<string, string>} moves - { oldSlot: newSlot }
   */
  const moveKeyTicks = (deckId, moves) => {
    const rename = (/** @type {string} */ id) => {
      const key = /^deck-(.+)-slot-(\d+)$/.exec(id)
      return key && key[1] === deckId && moves[key[2]] !== undefined
        ? `deck-${deckId}-slot-${moves[key[2]]}`
        : id
    }
    selectedPrintIds.value = selectedPrintIds.value.map(rename)
    printGrid.value = printGrid.value.map((id) => id && rename(id))
  }
  const staleTicks = computed(() => selectedPrintIds.value.filter(isStaleTick))
  watch(staleTicks, (stale) => {
    if (stale.length === 0) return
    const drop = new Set(stale)
    selectedPrintIds.value = selectedPrintIds.value.filter((id) => !drop.has(id))
  })

  /** Ticks every visible key of a deck, and nothing else. */
  const tickDeck = (/** @type {string} */ deckId) => {
    selectedPrintIds.value = printChecklistItems.value
      .filter((item) => item.groupId === `deck-${deckId}`)
      .map((item) => item.id)
  }

  const explicitlyPrintedLabels = computed(() => {
    const selected = new Set(selectedPrintIds.value)
    return printChecklistItems.value.filter((item) => selected.has(item.id))
  })

  /**
   * The label of a print entry (a printGrid place), or null.
   *
   * @param {string | null} id
   */
  const getLabelByOccurrenceId = (id) => (id && checklistItemsById.value.get(id)?.label) || null

  // Fit printGrid to the sheet, clear places of entries that are no longer
  // printed (or that are there twice), and put newly ticked entries on the
  // first free places. Entries whose place is gone because the sheet got
  // smaller count as new, so they move to a free place if there is one
  const syncPrintGrid = () => {
    if (printGrid.value.length !== totalPrintSlots.value) {
      /** @type {PrintPlaces} */
      const newGrid = new Array(totalPrintSlots.value).fill(null)
      for (let i = 0; i < Math.min(printGrid.value.length, totalPrintSlots.value); i++)
        newGrid[i] = printGrid.value[i]
      printGrid.value = newGrid
    }

    const validIds = new Set(explicitlyPrintedLabels.value.map((item) => item.id))
    const existingIds = new Set()
    for (let i = 0; i < printGrid.value.length; i++) {
      const id = printGrid.value[i]
      if (!id) continue
      if (!validIds.has(id) || existingIds.has(id)) printGrid.value[i] = null
      else existingIds.add(id)
    }

    let pointer = 0
    explicitlyPrintedLabels.value.forEach((item) => {
      if (!existingIds.has(item.id)) {
        while (pointer < printGrid.value.length && printGrid.value[pointer] !== null) pointer++
        if (pointer < printGrid.value.length) printGrid.value[pointer] = item.id
      }
    })
  }

  /**
   * Moves labels to other places on the sheet, as moveLabels() does.
   *
   * @param {MovedLabel[]} moved
   * @param {number} targetIndex
   */
  const movePrintLabels = (moved, targetIndex) => {
    printGrid.value = moveLabels(printGrid.value, moved, targetIndex, cols.value, rows.value)
  }

  // Ticked entries without a place on the sheet: they are not printed
  const unplacedPrintCount = computed(() => {
    const placed = new Set(printGrid.value.slice(0, totalPrintSlots.value))
    return explicitlyPrintedLabels.value.filter((item) => !placed.has(item.id)).length
  })

  // Only the printed entries and their order matter, not the content of their
  // labels: a deep watch would run on every edit of a label
  watch(() => explicitlyPrintedLabels.value.map((item) => item.id).join('\n'), syncPrintGrid)
  watch([printFormat, labelWidth, labelHeight, printOffsetY], syncPrintGrid)

  const printLabels = async () => {
    selectedId.value = null
    await nextTick()
    window.print()
  }

  return {
    moveKeyTicks,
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
    unplacedPrintCount,
    getLabelByOccurrenceId,
    tickDeck,
    syncPrintGrid,
    movePrintLabels,
    printLabels,
  }
}
