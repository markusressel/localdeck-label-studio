<script setup>
/** @import { PrintPlaces } from '../../types.js' */
import { computed, useTemplateRef } from 'vue'
import { cutLineStyle } from './cutLines.js'
import { useBoxSelection } from './useBoxSelection.js'
import { useCanvasPan } from './useCanvasPan.js'
import { useCanvasZoom } from './useCanvasZoom.js'
import { usePlaceDrag } from './usePlaceDrag.js'

const zoom = defineModel('zoom', { type: Number, required: true })

const { open, format, paper, material, offsetY, places, cols, labelWidth, labelHeight } =
  defineProps({
    // Whether the print view is open: opening it fits the sheet into the canvas
    open: { type: Boolean, required: true },
    format: { type: String, required: true },
    // Size of the sheet in mm
    paper: {
      type: /** @type {import('vue').PropType<{ w: number, h: number }>} */ (Object),
      required: true,
    },
    material: { type: String, required: true },
    // Top margin of the printer in mm
    offsetY: { type: Number, required: true },
    // The id of the print entry on each place, row by row, or null for a free place
    places: {
      type: /** @type {import('vue').PropType<PrintPlaces>} */ (Array),
      required: true,
    },
    // Places per row
    cols: { type: Number, required: true },
    // Size of a label in mm
    labelWidth: { type: Number, required: true },
    labelHeight: { type: Number, required: true },
  })

// move: labels were dropped on a place, with the arguments of moveLabels() in utils/printGrid.js
const emit = defineEmits(['move'])

const canvasRef = useTemplateRef('canvasRef')
const sheetRef = useTemplateRef('sheetRef')

const isOpen = () => open
const { startPan } = useCanvasPan({ canvasRef, isOpen })
const { zoomWithWheel } = useCanvasZoom({ zoom, canvasRef, sheetRef, paper: () => paper, isOpen })
const { selectedPlaces, selectionBox, startBox } = useBoxSelection({
  sheetRef,
  places: () => places,
  zoom: () => zoom.value,
})
const { dragTarget, startDrag, drop, endDrag } = usePlaceDrag({
  places: () => places,
  cols: () => cols,
  selectedPlaces,
  onMove: (moved, targetIndex) => emit('move', moved, targetIndex),
})

const startPanOrSelect = (/** @type {MouseEvent} */ e) => {
  // A click on the canvas takes the focus from a button or field, so Space
  // pans afterwards (preventDefault would keep the focus where it was)
  const focused = /** @type {HTMLElement | null} */ (document.activeElement)
  if (focused && focused !== document.body) focused.blur?.()

  if (startPan(e) || e.button !== 0) return
  // Without Shift, a press on a label starts its native drag
  const target = /** @type {Element} */ (e.target)
  if (target.closest('[draggable="true"]') && !e.shiftKey) return
  startBox(e)
}

const zoomedSizeStyle = computed(() => ({
  width: `calc(${paper.w}mm * ${zoom.value})`,
  height: `calc(${paper.h}mm * ${zoom.value})`,
}))
const sheetStyle = computed(() => ({
  transform: `scale(${zoom.value})`,
  backgroundSize: `${labelWidth}mm ${labelHeight}mm`,
  backgroundPosition: `5mm calc(5mm + ${offsetY}mm)`,
}))
const selectionBoxStyle = computed(() => {
  const box = selectionBox.value
  return box && { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }
})
const gridStyle = computed(() => ({
  marginTop: `${offsetY}mm`,
  gridTemplateColumns: `repeat(${cols}, ${labelWidth}mm)`,
  gridAutoRows: `${labelHeight}mm`,
}))
const placeStyle = computed(() => ({ width: `${labelWidth}mm`, height: `${labelHeight}mm` }))
</script>

<template>
  <!-- The mouse moves, zooms and selects on the canvas; Space + drag is handled in useCanvasPan.js -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    ref="canvasRef"
    class="print-preview-content"
    role="region"
    aria-label="Print sheet"
    @wheel.prevent="zoomWithWheel"
    @mousedown="startPanOrSelect"
  >
    <div class="canvas-infinite-space">
      <div class="paper-zoom-wrapper" :style="zoomedSizeStyle">
        <div
          ref="sheetRef"
          class="paper-sheet"
          :class="[`format-${format}`, `sheet-material-${material}`]"
          :style="sheetStyle"
        >
          <div
            v-if="selectionBox"
            class="print-selection-box no-print"
            :style="selectionBoxStyle"
          ></div>

          <div class="label-grid" :style="gridStyle">
            <!-- A place only takes a label that is dropped on it -->
            <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
            <div
              v-for="(labelId, index) in places"
              :key="'slot-' + index"
              class="print-grid-slot"
              :class="{
                'is-drag-over': dragTarget === index,
                'is-selected': selectedPlaces.has(index),
              }"
              :style="placeStyle"
              @dragover.prevent="dragTarget = index"
              @dragleave.prevent="dragTarget = null"
              @drop="drop($event, index)"
            >
              <div class="print-border-overlay" :style="cutLineStyle(places, index, cols)"></div>
              <!-- The label on this place; it must be draggable and pass on both drag events -->
              <slot
                v-if="labelId"
                :label-id="labelId"
                :index="index"
                :start-drag="startDrag"
                :end-drag="endDrag"
              ></slot>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The canvas: room to pan around the sheet in every direction */
.print-preview-content {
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

/* The cut lines of a label (borders set per place, see cutLines.js) */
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
