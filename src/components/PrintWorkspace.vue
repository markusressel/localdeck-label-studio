<script setup>
/** @import { Label } from '../types.js' */
import { computed, watch } from 'vue'
import { useStore } from '../composables/useStore.js'
import LabelPreview from './LabelPreview.vue'
import PrintChecklist from './printWorkspace/PrintChecklist.vue'
import PrintSettings from './printWorkspace/PrintSettings.vue'
import PrintSheet from './printWorkspace/PrintSheet.vue'
import { usePrintPageSize } from './printWorkspace/usePrintPageSize.js'

const {
  previewMode,
  activeDeckId,
  printFormat,
  printZoom,
  printOffsetY,
  selectedPrintIds,
  printGrid,
  labelWidth,
  labelHeight,
  labelMaterial,
  globalStyle,
  darkRoom,
  paperDimensions,
  totalPrintSlots,
  cols,
  printChecklistItems,
  unplacedPrintCount,
  getLabelByOccurrenceId,
  tickDeck,
  syncPrintGrid,
  movePrintLabels,
  updateLabel,
  iconsNotLoaded,
  printLabels,
} = useStore()

usePrintPageSize(printFormat)

// A place can name an entry that is gone until syncPrintGrid clears it: it shows as free
const shownPlaces = computed(() =>
  printGrid.value
    .slice(0, totalPrintSlots.value)
    .map((id) => (getLabelByOccurrenceId(id) ? id : null)),
)

// PrintSheet draws only the places with a label, which shownPlaces names
const labelOnSheet = (/** @type {string} */ id) => /** @type {Label} */ (getLabelByOccurrenceId(id))

const missingIcons = computed(() =>
  iconsNotLoaded(shownPlaces.value.flatMap((id) => (id ? [labelOnSheet(id)] : []))),
)

// Opening the print view: prints the shown deck unless labels are ticked already
watch(previewMode, (isOpen) => {
  if (!isOpen) return
  if (selectedPrintIds.value.length === 0) tickDeck(activeDeckId.value)
  syncPrintGrid()
})
</script>

<template>
  <div id="print-area" :inert="!previewMode">
    <PrintChecklist
      v-if="previewMode"
      v-model:selected-ids="selectedPrintIds"
      class="print-preview-sidebar no-print"
      :items="printChecklistItems"
    />

    <PrintSheet
      v-slot="{ labelId, index, startDrag: onPrintDragStart, endDrag: onPrintDragEnd }"
      v-model:zoom="printZoom"
      :open="previewMode"
      :format="printFormat"
      :paper="paperDimensions"
      :material="labelMaterial"
      :offset-y="printOffsetY"
      :places="shownPlaces"
      :cols="cols"
      :label-width="labelWidth"
      :label-height="labelHeight"
      @move="movePrintLabels"
    >
      <LabelPreview
        :label="labelOnSheet(labelId)"
        :width="labelWidth"
        :height="labelHeight"
        :scale="printZoom"
        :material="labelMaterial"
        :globals="globalStyle"
        print-mode
        :dark-room="darkRoom"
        draggable="true"
        @dragstart="onPrintDragStart($event, labelId, index)"
        @dragend="onPrintDragEnd"
        @move-content="updateLabel"
      />
    </PrintSheet>

    <PrintSettings
      v-if="previewMode"
      v-model:format="printFormat"
      v-model:offset-y="printOffsetY"
      class="print-preview-sidebar right-sidebar no-print"
      :unplaced-count="unplacedPrintCount"
      :missing-icons="missingIcons"
      @print="printLabels"
      @close="previewMode = false"
    />
  </div>
</template>

<!-- The rules for printing are in src/assets/print.css -->
<style scoped>
/* Print Area and Preview Mode */
#print-area {
  display: flex;
  position: fixed;
  top: var(--header-height);
  left: 0;
  width: 100%;
  height: calc(100vh - var(--header-height));
  background: color-mix(in srgb, var(--slate-900) 98%, transparent);
  z-index: 40;
  transform: translateY(-120%);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;
}

.preview-mode #print-area {
  transform: translateY(0);
}

.print-preview-sidebar {
  width: 320px;
  background: var(--card-bg);
  border-right: 1px solid var(--card-border);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0.5rem 0.5rem 1.5rem;
  gap: 1.5rem;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.print-preview-sidebar.right-sidebar {
  border-right: none;
  border-left: 1px solid var(--card-border);
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.5);
}

/* The canvas with the sheet takes the room between the sidebars */
.print-preview-content {
  flex: 1;
}
</style>
