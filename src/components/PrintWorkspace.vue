<script setup>
import { Icon } from '@iconify/vue'
import { useStore } from '../composables/useStore.js'
import { usePrintCanvas } from '../composables/usePrintCanvas.js'
import LabelPreview from './LabelPreview.vue'
import CustomSelect from './CustomSelect.vue'
import NumberStepper from './NumberStepper.vue'
import CustomCheckbox from './CustomCheckbox.vue'
import AlertBox from './AlertBox.vue'
import { computed, watchEffect, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { paperFormat } from '../utils/printGrid.js'

import { isEmoji } from '../utils/emojiUtils.js'

const {
  previewMode,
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
  updateLabel,
  printLabels,
} = useStore()

const previewContentRef = useTemplateRef('previewContentRef')
const paperSheetRef = useTemplateRef('paperSheetRef')

const {
  printDragTarget,
  selectedPrintSlots,
  printSelectionBox,
  onPrintDragStart,
  onPrintDrop,
  onPrintDragEnd,
  startPanOrSelect,
  handleZoom,
} = usePrintCanvas({ previewContentRef, paperSheetRef })

const paperFormatOptions = [
  { value: 'A4', label: 'A4 (Portrait)' },
  { value: 'A4-L', label: 'A4 (Landscape)' },
  { value: 'Letter', label: 'US Letter' },
]
const unplacedText = computed(() =>
  unplacedPrintCount.value === 1
    ? "1 ticked label doesn't"
    : `${unplacedPrintCount.value} ticked labels don't`,
)

// The reminder names the format as the list shows it, not its stored value
const printFormatName = computed(
  () => paperFormatOptions.find((o) => o.value === printFormat.value)?.label ?? printFormat.value,
)

// The print asks the browser for the page size of Paper Format. A <style> in
// the head, as the template can't hold one; print.css sets the margins to zero
const pageSizeStyle = document.createElement('style')
pageSizeStyle.dataset.printPageSize = ''
watchEffect(() => {
  pageSizeStyle.textContent = `@page { size: ${paperFormat(printFormat.value).pageSize}; }`
})
onMounted(() => document.head.appendChild(pageSizeStyle))
onUnmounted(() => pageSizeStyle.remove())

// Whether place `index` shows a label
const hasLabelAt = (index) => {
  const id = printGrid.value[index]
  return Boolean(id && getLabelByOccurrenceId(id))
}

// The cut lines of a place: right and bottom always, left and top only where
// no label is next to it, so two neighbors share one line
const getSlotBorderStyle = (index) => {
  if (!hasLabelAt(index)) return {}

  const borderValue = '0.5pt dashed black'
  const style = {
    borderRight: borderValue,
    borderBottom: borderValue,
  }

  if (index % cols.value === 0 || !hasLabelAt(index - 1)) {
    style.borderLeft = borderValue
  }

  if (index < cols.value || !hasLabelAt(index - cols.value)) {
    style.borderTop = borderValue
  }

  return style
}

// Group by deck id, not by name: two decks may share a name, and a deck may be called like the library group
const groupedChecklistItems = computed(() => {
  const groups = {}
  printChecklistItems.value.forEach((item) => {
    if (!groups[item.groupId])
      groups[item.groupId] = { id: item.groupId, category: item.category, items: [] }
    groups[item.groupId].items.push(item)
  })

  const sortedGroups = Object.values(groups).sort((a, b) => {
    if (a.id === 'library') return 1
    if (b.id === 'library') return -1
    return a.category.localeCompare(b.category)
  })

  return sortedGroups.map((group) => {
    const items = group.items.sort((a, b) => {
      const textA = a.label.text || 'Unnamed'
      const textB = b.label.text || 'Unnamed'
      return textA.localeCompare(textB)
    })
    return {
      id: group.id,
      category: group.category,
      items,
    }
  })
})

const selectedPrintSet = computed(() => new Set(selectedPrintIds.value))
const selectedCountOf = (group) =>
  group.items.filter((item) => selectedPrintSet.value.has(item.id)).length

const isGroupFullySelected = (group) =>
  group.items.length > 0 && selectedCountOf(group) === group.items.length

const isGroupPartiallySelected = (group) => {
  const count = selectedCountOf(group)
  return count > 0 && count < group.items.length
}

// Ticks or unticks all entries of a group; the order of the other ticks stays
const toggleGroupSelection = (group) => {
  const groupIds = new Set(group.items.map((item) => item.id))
  if (isGroupFullySelected(group)) {
    selectedPrintIds.value = selectedPrintIds.value.filter((id) => !groupIds.has(id))
  } else {
    const missing = group.items
      .map((item) => item.id)
      .filter((id) => !selectedPrintSet.value.has(id))
    selectedPrintIds.value = [...selectedPrintIds.value, ...missing]
  }
}
</script>

<template>
  <div id="print-area">
    <aside
      v-if="previewMode"
      class="print-preview-sidebar no-print"
      aria-labelledby="print-labels-title"
    >
      <h2 id="print-labels-title">Labels to Print</h2>

      <div class="setting-group-vertical checklist-panel">
        <div class="labels-checklist">
          <div v-for="group in groupedChecklistItems" :key="group.id" class="checklist-group">
            <div class="checklist-group-header">
              <CustomCheckbox
                :model-value="isGroupFullySelected(group)"
                :indeterminate="isGroupPartiallySelected(group)"
                @update:model-value="toggleGroupSelection(group)"
              >
                {{ group.category }}
              </CustomCheckbox>
            </div>

            <div class="tree-children">
              <!-- Vertical main branch -->
              <div class="tree-branch"></div>

              <div v-for="item in group.items" :key="item.id" class="checklist-item">
                <!-- Horizontal sub-branch -->
                <div class="tree-twig"></div>

                <CustomCheckbox
                  v-model="selectedPrintIds"
                  :value="item.id"
                  class="checklist-checkbox"
                >
                  <div class="checklist-row">
                    <span class="checklist-name">
                      <Icon
                        v-if="item.label.icon && !isEmoji(item.label.icon)"
                        :icon="item.label.icon"
                        class="checklist-icon"
                      />
                      <span
                        v-else-if="item.label.icon && isEmoji(item.label.icon)"
                        class="checklist-icon"
                        >{{ item.label.icon }}</span
                      >
                      <span class="checklist-text">{{ item.label.text || 'Unnamed' }}</span>
                    </span>
                    <span v-if="item.hint" class="checklist-hint">
                      {{ item.hint }}
                    </span>
                  </div>
                </CustomCheckbox>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <!-- The mouse moves, zooms and selects on the canvas; Space + drag is handled in usePrintCanvas.js -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      ref="previewContentRef"
      class="print-preview-content"
      role="region"
      aria-label="Print sheet"
      @wheel.prevent="handleZoom"
      @mousedown="startPanOrSelect"
    >
      <div class="canvas-infinite-space">
        <div
          class="paper-zoom-wrapper"
          :style="{
            width: `calc(${paperDimensions.w}mm * ${printZoom})`,
            height: `calc(${paperDimensions.h}mm * ${printZoom})`,
          }"
        >
          <div
            ref="paperSheetRef"
            class="paper-sheet"
            :class="['format-' + printFormat, 'sheet-material-' + labelMaterial]"
            :style="{
              transform: `scale(${printZoom})`,
              backgroundSize: `${labelWidth}mm ${labelHeight}mm`,
              backgroundPosition: `5mm calc(5mm + ${printOffsetY}mm)`,
            }"
          >
            <div
              v-if="printSelectionBox"
              class="print-selection-box no-print"
              :style="{
                left: printSelectionBox.x + 'px',
                top: printSelectionBox.y + 'px',
                width: printSelectionBox.w + 'px',
                height: printSelectionBox.h + 'px',
              }"
            ></div>

            <div
              class="label-grid"
              :style="{
                marginTop: printOffsetY + 'mm',
                gridTemplateColumns: `repeat(${cols}, ${labelWidth}mm)`,
                gridAutoRows: `${labelHeight}mm`,
              }"
            >
              <!-- A place only takes a label that is dropped on it -->
              <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
              <div
                v-for="(labelId, index) in printGrid.slice(0, totalPrintSlots)"
                :key="'slot-' + index"
                class="print-grid-slot"
                :class="{
                  'is-drag-over': printDragTarget === index,
                  'is-selected': selectedPrintSlots.has(index),
                }"
                :style="{ width: labelWidth + 'mm', height: labelHeight + 'mm' }"
                @dragover.prevent="printDragTarget = index"
                @dragleave.prevent="printDragTarget = null"
                @drop="onPrintDrop($event, index)"
              >
                <div class="print-border-overlay" :style="getSlotBorderStyle(index)"></div>
                <!-- A place can name an entry that is gone until syncPrintGrid clears it -->
                <LabelPreview
                  v-if="hasLabelAt(index)"
                  :label="getLabelByOccurrenceId(labelId)"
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <aside
      v-if="previewMode"
      class="print-preview-sidebar right-sidebar no-print"
      aria-labelledby="print-settings-title"
    >
      <div class="print-settings">
        <h2 id="print-settings-title">Print Settings</h2>

        <div class="setting-group-vertical">
          <label>Paper Format</label>
          <CustomSelect v-model="printFormat" :options="paperFormatOptions" />
        </div>

        <div class="setting-group-vertical">
          <label>Printer Hardware Top Margin (mm)</label>
          <small>Shift labels down if your printer cuts them off.</small>
          <NumberStepper
            v-model="printOffsetY"
            aria-label="Printer Hardware Top Margin (mm)"
            :min="0"
            :max="50"
            :default-val="0"
          />
        </div>
      </div>

      <div class="print-actions-bottom">
        <AlertBox v-if="unplacedPrintCount > 0" type="error" class="print-overflow-warning">
          {{ unplacedText }} fit on the sheet and won't be printed. Untick labels, or choose a
          bigger <strong>Paper Format</strong>.
        </AlertBox>
        <AlertBox type="warning" class="paper-format-reminder">
          Please ensure your browser's print dialog is manually set to
          <strong>{{ printFormatName }}</strong> to match your preview.
        </AlertBox>
        <button type="button" class="primary print-now-btn" @click="printLabels">
          <Icon icon="mdi:printer" /> Print
        </button>
        <button type="button" class="secondary exit-preview-btn" @click="previewMode = false">
          Cancel
        </button>
      </div>
    </aside>
  </div>
</template>

<!-- Unscoped on purpose: these rules also style child components.
     The rules for printing are in src/assets/print.css. -->
<style>
/* Print Area and Preview Mode */
#print-area {
  display: flex;
  position: fixed;
  top: 76px;
  left: 0;
  width: 100%;
  height: calc(100vh - 76px);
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

.print-preview-sidebar h2 {
  font-size: 1.25rem;
  margin: 0;
}

.setting-group-vertical {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.setting-group-vertical label {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-muted);
}
.setting-group-vertical select,
.setting-group-vertical input[type='number'] {
  width: 100%;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--card-border);
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
}
.setting-group-vertical small {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 0.25rem;
}

/* Labels to Print: one group per deck, as a tree */
.checklist-panel {
  flex: 1;
  overflow: hidden;
}

.labels-checklist {
  overflow-y: auto;
  flex: 1;
  padding-right: 1rem;
}

.checklist-group {
  margin-bottom: 1.5rem;
}

.checklist-group-header {
  font-size: 0.75rem;
  color: var(--text-color);
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.tree-children {
  position: relative;
  margin-left: 9px;
}

.tree-branch,
.tree-twig {
  position: absolute;
  left: 0;
  background: var(--card-border);
  opacity: 0.6;
}

.tree-branch {
  top: -0.25rem;
  bottom: 0.65rem;
  width: 1px;
}

.tree-twig {
  top: 0.6rem;
  width: 0.8rem;
  height: 1px;
}

.checklist-item {
  position: relative;
  padding-left: 1.25rem;
  margin-bottom: 0.5rem;
}

.checklist-checkbox {
  font-size: 0.85rem;
  width: 100%;
}

.checklist-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.checklist-name {
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.checklist-icon {
  margin-right: 6px;
  vertical-align: middle;
  font-size: 1.1em;
  flex-shrink: 0;
}

.checklist-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.checklist-hint {
  font-size: 0.65rem;
  color: var(--text-muted);
  opacity: 0.7;
  margin-left: 0.5rem;
  flex-shrink: 0;
}

/* Print Settings */
.print-settings {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-right: 1rem;
}

.print-actions-bottom {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
  padding-top: 1.5rem;
  border-top: 1px solid var(--card-border);
}

.print-actions-bottom button {
  width: 100%;
}

/* The canvas: room to pan around the sheet in every direction */
.print-preview-content {
  flex: 1;
  overflow: auto;
  padding: 2rem;
  background: var(--bg-color);
}

.canvas-infinite-space {
  padding: 100vh 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: max-content;
  min-height: max-content;
}

.paper-zoom-wrapper {
  margin: 2rem auto;
}

/* The sheet at its size in mm; zoom scales it with a transform */
.paper-sheet {
  background: white;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  position: relative;
  background-image:
    linear-gradient(#e5e5e5 1px, transparent 1px),
    linear-gradient(90deg, #e5e5e5 1px, transparent 1px);
  padding: 5mm;
  margin: auto;
  flex-shrink: 0;
  box-sizing: border-box;
  transform-origin: top left;
}

.format-A4 {
  width: 210mm;
  min-height: 297mm;
}
.format-A4-L {
  width: 297mm;
  min-height: 210mm;
}
.format-Letter {
  width: 215.9mm;
  min-height: 279.4mm;
}

.sheet-material-transparent {
  background-color: #f0f4f8;
}
.sheet-material-transparent::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(
      45deg,
      rgba(0, 0, 0, 0.02) 25%,
      transparent 25%,
      transparent 75%,
      rgba(0, 0, 0, 0.02) 75%,
      rgba(0, 0, 0, 0.02)
    ),
    linear-gradient(
      45deg,
      rgba(0, 0, 0, 0.02) 25%,
      transparent 25%,
      transparent 75%,
      rgba(0, 0, 0, 0.02) 75%,
      rgba(0, 0, 0, 0.02)
    );
  background-size: 20px 20px;
  background-position:
    0 0,
    10px 10px;
  z-index: 0;
}

/* The places of the labels: side by side without a gap, so neighbors share a
   cut line. The columns are set to the count of the store (cols), so the grid
   can't wrap differently from it by rounding */
.label-grid {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0;
  justify-content: start;
  align-content: start;
}

.print-grid-slot {
  box-sizing: border-box;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.1s;
  break-inside: avoid;
}
.print-grid-slot.is-drag-over {
  background: color-mix(in srgb, var(--primary) 20%, transparent);
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}

.print-grid-slot.is-selected {
  outline: 2px solid var(--blue-500);
  outline-offset: -2px;
  background: color-mix(in srgb, var(--blue-500) 15%, transparent);
}

/* The cut lines of a label (borders set per place in PrintWorkspace.vue) */
.print-border-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-sizing: border-box;
  z-index: 50;
}

.print-selection-box {
  position: absolute;
  background: color-mix(in srgb, var(--blue-500) 20%, transparent);
  border: 1px solid var(--blue-500);
  pointer-events: none;
  z-index: 100;
}
</style>
