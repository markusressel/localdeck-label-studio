<script setup>
/** @import { DeckKey, PreviewSettings } from '../types.js' */
import { computed, ref, useTemplateRef } from 'vue'
import { Icon } from '@iconify/vue'
import { usePanelHeight } from '../composables/usePanelHeight.js'
import { useStore } from '../composables/useStore.js'
import { getKeyNumber } from '../utils/keyNumber.js'
import DragHandle from './DragHandle.vue'
import DeckSwitcher from './deckWorkspace/DeckSwitcher.vue'
import DeviceGrid from './deckWorkspace/DeviceGrid.vue'
import GlobalLight from './deckWorkspace/GlobalLight.vue'
import LabelLibrary from './deckWorkspace/LabelLibrary.vue'
import RenderSettings from './deckWorkspace/RenderSettings.vue'
import { useFitHeight } from './deckWorkspace/useFitHeight.js'
import { useKeySelection } from './deckWorkspace/useKeySelection.js'

const {
  decks,
  activeDeckId,
  activeDeck,
  addDeck,
  renameDeck,
  removeDeck,
  deckPanelHeight,
  labelWidth,
  labelHeight,
  labelMaterial,
  globalStyle,
  globalLightColor,
  globalLightBrightness,
  globalLightEffect,
  zoomLevel,
  darkRoom,
  preview2dLedIntensity,
  preview2dTranslucency,
  preview2dFalloff,
  labels,
  selectedId,
  previewMode,
  getLabelAtSlot,
  fillMatrix,
  clearSlot,
  matrixWidth,
  matrixHeight,
  totalMatrixSlots,
  addLabelToFill,
  updateLabel,
  placeLabelInSlot,
  moveLibraryLabel,
  isDragging,
} = useStore()

const fitHeight = useFitHeight({
  panelRef: useTemplateRef('panelRef'),
  headerRef: useTemplateRef('panelHeaderRef'),
  contentRef: useTemplateRef('deviceRef'),
})
const { shownHeight, resizeBy } = usePanelHeight({
  containerRef: useTemplateRef('sectionRef'),
  height: deckPanelHeight,
  defaultHeight: fitHeight,
  min: 200,
  // The label library below the deck keeps at least this much, gaps and drag handle included
  reserved: 150,
})
const panelStyle = computed(() => ({ flex: `0 0 ${shownHeight.value}px` }))

const roomIcon = computed(() => (darkRoom.value ? 'mdi:weather-night' : 'mdi:weather-sunny'))

// What all labels on this screen are drawn with: props of LabelPreview.vue
/** @type {import('vue').ComputedRef<PreviewSettings>} */
const preview = computed(() => ({
  width: labelWidth.value,
  height: labelHeight.value,
  material: labelMaterial.value,
  globals: globalStyle.value,
  darkRoom: darkRoom.value,
  light: {
    intensity: preview2dLedIntensity.value,
    translucency: preview2dTranslucency.value,
    falloff: preview2dFalloff.value,
  },
}))

const { selectKey, selectLibraryLabel, isKeySelected } = useKeySelection({
  selectedId,
  activeDeckId,
  activeDeck,
  keyCount: totalMatrixSlots,
  // The print view covers the deck: don't change keys the user can't see
  canClear: () => !previewMode.value,
  clearSlot,
  addLabel: addLabelToFill,
})

// The keys of the active deck, row by row: their slot index, label (or null) and printed key number
/** @type {import('vue').ComputedRef<DeckKey[]>} */
const deckKeys = computed(() =>
  Array.from({ length: totalMatrixSlots.value }, (_, index) => {
    const label = getLabelAtSlot(index)
    return {
      index,
      label,
      number: getKeyNumber(index, matrixWidth.value, matrixHeight.value),
      isSelected: isKeySelected(index, label),
    }
  }),
)

// The labels on the visible keys of the active deck, marked in the library
const labelIdsOnKeys = computed(
  () => new Set(deckKeys.value.flatMap(({ label }) => (label ? [label.id] : []))),
)

// The key or library entry under a dragged label; one for both lists, so only one is highlighted
const dropTarget = ref(null)
</script>

<template>
  <div ref="sectionRef" class="grid-section">
    <!-- LocalDeck Preview -->
    <div ref="panelRef" class="deck-preview-panel" :style="panelStyle">
      <div ref="panelHeaderRef" class="section-header device-header">
        <DeckSwitcher
          v-model:active-deck-id="activeDeckId"
          :decks="decks"
          :active-deck="activeDeck"
          @add="addDeck"
          @rename="renameDeck(activeDeck.id, $event)"
          @remove="removeDeck(activeDeck.id)"
        />

        <div class="spacer"></div>

        <button
          type="button"
          class="plain-btn room-light-btn"
          title="Toggle Room Lighting"
          aria-label="Toggle Room Lighting"
          :aria-pressed="darkRoom"
          @click="darkRoom = !darkRoom"
        >
          <Icon :key="roomIcon" :icon="roomIcon" />
        </button>

        <GlobalLight
          v-model:color="globalLightColor"
          v-model:brightness="globalLightBrightness"
          v-model:effect="globalLightEffect"
        />
      </div>
      <div class="device-preview-container">
        <RenderSettings
          v-model:intensity="preview2dLedIntensity"
          v-model:translucency="preview2dTranslucency"
          v-model:falloff="preview2dFalloff"
          class="floating-controls"
        />
        <div ref="deviceRef" class="localdeck-device">
          <DeviceGrid
            v-model:is-dragging="isDragging"
            v-model:drop-target="dropTarget"
            :keys="deckKeys"
            :columns="matrixWidth"
            :preview="preview"
            @select="selectKey"
            @drop-label="({ labelId, fromSlot }, slot) => placeLabelInSlot(labelId, slot, fromSlot)"
            @move-content="updateLabel"
          />
        </div>
      </div>
    </div>

    <DragHandle
      title="Drag to resize, double-click to fit the deck"
      @resize="resizeBy"
      @reset="deckPanelHeight = null"
    />

    <LabelLibrary
      v-model:zoom="zoomLevel"
      v-model:is-dragging="isDragging"
      v-model:drop-target="dropTarget"
      :labels="labels"
      :selected-id="selectedId"
      :ids-on-keys="labelIdsOnKeys"
      :preview="preview"
      @select="selectLibraryLabel"
      @add="addLabelToFill()"
      @fill-deck="fillMatrix"
      @reorder="moveLibraryLabel"
      @move-content="updateLabel"
    />
  </div>
</template>

<style scoped>
.grid-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  overflow: hidden;
}

.deck-preview-panel,
.library-panel {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  overflow: hidden;
}

.library-panel {
  flex: 1;
}

.room-light-btn {
  margin-right: 1rem;
  font-size: 1.5rem;
  color: var(--text-muted);
}

.section-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  gap: 1rem;
  background: color-mix(in srgb, var(--slate-900) 90%, transparent);
  position: sticky;
  top: 0;
  z-index: 30;
}

.device-header {
  border-bottom: none;
}

.device-preview-container {
  /* Let block layout handle the height correctly */
  display: block;
  overflow: auto;
  flex: 1;
  position: relative;
}

.localdeck-device {
  margin: 2rem auto;
  width: max-content;
  height: max-content;
  flex-shrink: 0;
  background: #1a1b1e;
  padding: 1rem;
  border-radius: 12px;
  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.5),
    inset 0 2px 4px rgba(255, 255, 255, 0.05);
  border: 1px solid #333;
}

.spacer {
  flex: 1;
}

/* 2D render settings over the deck */
.floating-controls {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 10;
}
</style>
