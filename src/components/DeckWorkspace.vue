<script setup>
import { Icon } from '@iconify/vue'
import { useEventListener } from '../composables/useEventListener.js'
import { useStore } from '../composables/useStore.js'
import { ref, computed, watch, onMounted, onUnmounted, useTemplateRef } from 'vue'
import LabelPreview from './LabelPreview.vue'
import ColorPicker from './ColorPicker.vue'
import CustomSelect from './CustomSelect.vue'
import CustomInput from './CustomInput.vue'
import CustomSlider from './CustomSlider.vue'
import DragHandle from './DragHandle.vue'
import NumberStepper from './NumberStepper.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { LIGHT_EFFECT_OPTIONS } from '../utils/lightEffects.js'
import { getKeyNumber } from '../utils/keyNumber.js'
import { setDragGhost } from './dragGhost.js'

const show2dSettings = ref(false)

const store = useStore()
const {
  decks,
  activeDeckId,
  activeDeck,
  deckPanelHeight,
  labelWidth,
  labelHeight,
  labelMaterial,
  globalLightColor,
  globalLightBrightness,
  globalLightEffect,
  zoomLevel,
  darkRoom,
  preview2dLedIntensity,
  preview2dTranslucency,
  preview2dFalloff,
  labels,
  dragOverTarget,
  selectedId,
  previewMode,
  getLabelAtSlot,
  fillMatrix,
  clearSlot,
  matrixWidth,
  matrixHeight,
  totalMatrixSlots,
  addLabel,
  onDragEnd,
  onDropDeckSlot,
  onDropLibrary,
} = store

const MIN_PANEL_HEIGHT = 200
// The label library below the deck keeps at least this much, gaps and drag handle included
const LIBRARY_MIN_SPACE = 150
const sectionRef = useTemplateRef('sectionRef')
const sectionHeight = ref(window.innerHeight)
const measureSection = () => {
  if (sectionRef.value) sectionHeight.value = sectionRef.value.clientHeight
}
const clampPanelHeight = (h) =>
  Math.max(MIN_PANEL_HEIGHT, Math.min(h, sectionHeight.value - LIBRARY_MIN_SPACE))

// Height that shows the whole deck: header, device and its margins, panel border
const panelRef = useTemplateRef('panelRef')
const panelHeaderRef = useTemplateRef('panelHeaderRef')
const deviceRef = useTemplateRef('deviceRef')
const fitHeight = ref(400)
const measureFitHeight = () => {
  if (!panelRef.value || !panelHeaderRef.value || !deviceRef.value) return
  const deviceStyle = getComputedStyle(deviceRef.value)
  const border = panelRef.value.offsetHeight - panelRef.value.clientHeight
  fitHeight.value = Math.ceil(
    panelHeaderRef.value.offsetHeight +
      deviceRef.value.offsetHeight +
      parseFloat(deviceStyle.marginTop) +
      parseFloat(deviceStyle.marginBottom) +
      border,
  )
}
let deviceObserver = null
onMounted(() => {
  measureFitHeight()
  measureSection()
  deviceObserver = new ResizeObserver(() => {
    measureFitHeight()
    measureSection()
  })
  deviceObserver.observe(deviceRef.value)
  deviceObserver.observe(sectionRef.value)
})
onUnmounted(() => deviceObserver?.disconnect())

// A dragged height is saved; until then the panel fits the deck
const shownPanelHeight = computed(() => clampPanelHeight(deckPanelHeight.value ?? fitHeight.value))
const onResize = (delta) => {
  deckPanelHeight.value = clampPanelHeight(shownPanelHeight.value + delta)
}

// The open deck dialog: 'add', 'rename', 'delete' or null
const deckDialog = ref(null)

const addDeck = (name) => {
  store.addDeck(name)
  deckDialog.value = null
}

const renameDeck = (name) => {
  store.renameDeck(activeDeck.value.id, name)
  deckDialog.value = null
}

const removeDeck = () => {
  store.removeDeck(activeDeck.value.id)
  deckDialog.value = null
}

const deckOptions = computed(() => decks.value.map((d) => ({ value: d.id, label: d.name })))

const librarySearch = ref('')

const filteredLabels = computed(() => {
  const query = librarySearch.value.toLowerCase().trim()
  if (!query) return labels.value

  return labels.value.filter((l) => {
    const textMatch = l.text && l.text.toLowerCase().includes(query)
    const iconMatch = l.icon && l.icon.toLowerCase().includes(query)
    return textMatch || iconMatch
  })
})

// The keys of the active deck, row by row: their slot index, label (or null) and printed key number
const deckKeys = computed(() =>
  Array.from({ length: totalMatrixSlots.value }, (_, index) => ({
    index,
    label: getLabelAtSlot(index),
    number: getKeyNumber(index, matrixWidth.value, matrixHeight.value),
  })),
)

// The labels on the visible keys of the active deck, marked in the library
const labelIdsOnKeys = computed(
  () => new Set(deckKeys.value.filter((k) => k.label).map((k) => k.label.id)),
)

// Entering the next key fires before leaving the last one: only clear our own highlight
const onDragLeave = (target) => {
  if (dragOverTarget.value === target) dragOverTarget.value = null
}

// The store sets the drag data; the drag image is UI work
const onDragStart = (e, label, source) => {
  store.onDragStart(e, label, source)
  setDragGhost(e, label.text)
}

// The key the user clicked, so Delete empties that key and not another one with
// the same label. Null when the label was selected in the library.
const selectedSlot = ref(null)
const selectedKey = computed(() => {
  const index = selectedSlot.value
  if (index === null || index >= totalMatrixSlots.value) return null
  return activeDeck.value.slots?.[index] === selectedId.value ? index : null
})
watch(activeDeckId, () => {
  selectedSlot.value = null
})

const selectKey = (key) => {
  if (!key.label) return
  selectedId.value = key.label.id
  selectedSlot.value = key.index
}

const selectLibraryLabel = (label) => {
  selectedId.value = label.id
  selectedSlot.value = null
}

// A clicked key is the selected one; a label selected in the library marks every key it is on
const isKeySelected = (key) => {
  if (selectedKey.value !== null) return key.index === selectedKey.value
  return !!key.label && selectedId.value === key.label.id
}

// Delete and Backspace belong to a focused control (a field, button, switch, list...), not to the deck
const INTERACTIVE =
  'input, textarea, select, button, a[href], [contenteditable], [tabindex], [role="dialog"]'

const handleKeydown = (e) => {
  if (e.key !== 'Delete' && e.key !== 'Backspace') return
  // The print view covers the deck: don't change keys the user can't see
  if (previewMode.value) return
  if (e.target instanceof Element && (e.target.isContentEditable || e.target.closest(INTERACTIVE)))
    return
  if (selectedKey.value === null) return
  clearSlot(selectedKey.value)
}

useEventListener(window, 'keydown', handleKeydown)
</script>

<template>
  <div ref="sectionRef" class="grid-section">
    <!-- LocalDeck Preview -->
    <div ref="panelRef" class="deck-preview-panel" :style="{ flex: `0 0 ${shownPanelHeight}px` }">
      <div ref="panelHeaderRef" class="section-header device-header">
        <CustomSelect v-model="activeDeckId" :options="deckOptions" class="deck-select" />
        <div class="deck-actions">
          <button
            type="button"
            class="icon-btn"
            title="Add New Deck"
            aria-label="Add New Deck"
            @click="deckDialog = 'add'"
          >
            <Icon icon="mdi:plus" />
          </button>
          <button
            type="button"
            class="icon-btn"
            title="Rename Deck"
            aria-label="Rename Deck"
            @click="deckDialog = 'rename'"
          >
            <Icon icon="mdi:pencil" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :disabled="decks.length <= 1"
            title="Delete Deck"
            aria-label="Delete Deck"
            @click="deckDialog = 'delete'"
          >
            <Icon icon="mdi:trash-can-outline" />
          </button>
        </div>

        <div class="spacer"></div>

        <button
          type="button"
          class="plain-btn room-light-btn"
          title="Toggle Room Lighting"
          aria-label="Toggle Room Lighting"
          :aria-pressed="darkRoom"
          @click="darkRoom = !darkRoom"
        >
          <Icon
            :key="darkRoom ? 'night' : 'sunny'"
            :icon="darkRoom ? 'mdi:weather-night' : 'mdi:weather-sunny'"
          />
        </button>

        <div class="setting-group global-light-group">
          <Icon icon="mdi:led-on" class="led-icon" />
          <div class="light-controls">
            <ColorPicker v-model="globalLightColor" title="Global LED Color" />
            <div class="brightness-slider" title="Global Brightness">
              <CustomSlider v-model="globalLightBrightness" :min="0" :max="100" show-value />
            </div>
            <CustomSelect
              v-model="globalLightEffect"
              :options="LIGHT_EFFECT_OPTIONS"
              class="effect-select"
            />
          </div>
        </div>
      </div>
      <div class="device-preview-container">
        <!-- 2D Render Settings Overlay -->
        <div class="floating-controls">
          <div class="settings-dropdown">
            <button
              type="button"
              class="floating-btn"
              :class="{ active: show2dSettings }"
              title="2D Render Settings"
              :aria-expanded="show2dSettings"
              @click="show2dSettings = !show2dSettings"
            >
              <Icon icon="mdi:cog" />
              <span>2D Render Settings</span>
              <Icon :icon="show2dSettings ? 'mdi:chevron-up' : 'mdi:chevron-down'" />
            </button>

            <div v-if="show2dSettings" class="settings-panel">
              <div
                class="setting-field"
                title="Scales the light of every LED: cap walls, label and the glow on the case"
              >
                <label>LED Intensity (0-2)</label>
                <NumberStepper
                  v-model="preview2dLedIntensity"
                  aria-label="LED Intensity (0-2)"
                  :min="0"
                  :max="2"
                  :step="0.05"
                  :default-val="1"
                />
              </div>

              <div class="setting-row-multi">
                <div
                  class="setting-field half"
                  title="How much LED light passes through the label. Set by the label material"
                >
                  <label>Translucency</label>
                  <NumberStepper
                    v-model="preview2dTranslucency"
                    aria-label="Translucency"
                    :min="0"
                    :max="1"
                    :step="0.01"
                    :default-val="1"
                  />
                </div>
                <div
                  class="setting-field half"
                  title="How far the label scatters the light. Set by the label material"
                >
                  <label>Diffusion (px)</label>
                  <NumberStepper
                    v-model="preview2dFalloff"
                    aria-label="Diffusion (px)"
                    :min="0"
                    :max="20"
                    :step="1"
                    :default-val="0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div ref="deviceRef" class="localdeck-device">
          <div
            class="device-grid"
            :style="{ gridTemplateColumns: `repeat(${matrixWidth}, max-content)` }"
          >
            <!-- TODO: keys can only be selected with the mouse; focusable keys also need a new rule for Delete (see INTERACTIVE) -->
            <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
            <div
              v-for="key in deckKeys"
              :key="'deck-slot-' + key.index"
              class="device-slot"
              :class="{
                'is-selected': isKeySelected(key),
                'is-drag-over': dragOverTarget === 'deck-' + key.index,
                'empty-slot': !key.label,
              }"
              :draggable="!!key.label"
              :style="
                !key.label
                  ? {
                      width: `calc((${labelWidth + 4}mm) * 1.5)`,
                      height: `calc((${labelHeight + 4}mm) * 1.5)`,
                    }
                  : {}
              "
              @click="selectKey(key)"
              @dragstart="key.label && onDragStart($event, key.label, String(key.index))"
              @dragenter.prevent="dragOverTarget = 'deck-' + key.index"
              @dragleave.prevent="onDragLeave('deck-' + key.index)"
              @dragend="onDragEnd"
              @dragover.prevent="dragOverTarget = 'deck-' + key.index"
              @drop="onDropDeckSlot($event, key.index)"
            >
              <div class="slot-hardware-index">{{ key.number }}</div>
              <LabelPreview
                v-if="key.label"
                :label="key.label"
                :width="labelWidth"
                :height="labelHeight"
                :scale="1.5"
                :material="labelMaterial"
                :print-mode="false"
                :dark-room="darkRoom"
              />
              <div v-if="isKeySelected(key)" class="item-overlay">
                <Icon icon="mdi:pencil" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <DragHandle
      title="Drag to resize, double-click to fit the deck"
      @resize="onResize"
      @reset="deckPanelHeight = null"
    />

    <!-- Label Library -->
    <div class="library-panel">
      <div class="section-header">
        <h2>Label Library</h2>
        <span class="badge">{{ labels.length }} items</span>

        <div class="library-search">
          <CustomInput
            v-model="librarySearch"
            aria-label="Search labels"
            placeholder="Search labels..."
            icon="mdi:magnify"
            @keydown.esc="librarySearch = ''"
          />
        </div>

        <button
          type="button"
          class="fill-btn"
          title="Put labels that are not on this deck yet onto its empty keys"
          @click="fillMatrix"
        >
          <Icon icon="mdi:playlist-plus" /> Fill Empty Deck Slots
        </button>

        <div class="spacer"></div>
        <div class="zoom-controls">
          <button
            type="button"
            class="plain-btn"
            title="Zoom out"
            aria-label="Zoom out"
            @click="zoomLevel = Math.max(1, zoomLevel - 0.5)"
          >
            <Icon icon="mdi:magnify-minus" />
          </button>
          <div class="zoom-slider" title="Zoom Level">
            <CustomSlider v-model="zoomLevel" :min="1" :max="6" :step="0.5" />
          </div>
          <button
            type="button"
            class="plain-btn"
            title="Zoom in"
            aria-label="Zoom in"
            @click="zoomLevel = Math.min(6, zoomLevel + 0.5)"
          >
            <Icon icon="mdi:magnify-plus" />
          </button>
          <span class="zoom-text">{{ zoomLevel }}x</span>
        </div>
      </div>

      <div class="interactive-grid">
        <!-- TODO: labels can only be selected with the mouse, as the keys above -->
        <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
        <div
          v-for="label in filteredLabels"
          :key="label.id"
          class="grid-item-wrapper"
          :class="{
            'is-selected': selectedId === label.id,
            'is-in-preview': labelIdsOnKeys.has(label.id),
            'is-drag-over': dragOverTarget === 'lib-' + label.id,
          }"
          draggable="true"
          @click="selectLibraryLabel(label)"
          @dragstart="onDragStart($event, label)"
          @dragenter.prevent="dragOverTarget = 'lib-' + label.id"
          @dragleave.prevent="onDragLeave('lib-' + label.id)"
          @dragend="onDragEnd"
          @dragover.prevent="dragOverTarget = 'lib-' + label.id"
          @drop="onDropLibrary($event, label)"
        >
          <LabelPreview
            :label="label"
            :width="labelWidth"
            :height="labelHeight"
            :scale="zoomLevel"
            :material="labelMaterial"
            :print-mode="false"
            :dark-room="darkRoom"
          />
          <div v-if="selectedId === label.id" class="item-overlay">
            <Icon icon="mdi:pencil" />
          </div>
        </div>

        <button
          type="button"
          class="add-grid-item"
          :style="{
            width: `calc((${labelWidth + 4}mm) * ${zoomLevel})`,
            height: `calc((${labelHeight + 4}mm) * ${zoomLevel})`,
          }"
          title="Add new label to library"
          aria-label="Add new label to library"
          @click="addLabel({}, null)"
        >
          <Icon icon="mdi:plus" />
        </button>
      </div>
    </div>

    <ConfirmDialog
      v-if="deckDialog === 'add'"
      key="add"
      title="Add a deck"
      message="Enter a name for the new deck:"
      initial-value="New Deck"
      confirm-label="Add"
      @confirm="addDeck"
      @cancel="deckDialog = null"
    />
    <ConfirmDialog
      v-else-if="deckDialog === 'rename'"
      key="rename"
      title="Rename the deck"
      message="Enter a new name for this deck:"
      :initial-value="activeDeck.name"
      confirm-label="Rename"
      @confirm="renameDeck"
      @cancel="deckDialog = null"
    />
    <ConfirmDialog
      v-else-if="deckDialog === 'delete'"
      key="delete"
      title="Delete the deck?"
      :message="`The deck “${activeDeck.name}” is deleted. Its labels stay in the label library.`"
      confirm-label="Delete"
      danger
      @confirm="removeDeck"
      @cancel="deckDialog = null"
    />
  </div>
</template>

<style scoped>
/* Prevent dragleave flickering by making the content of keys and tiles un-hoverable during a drag */
.is-dragging-global .device-slot :deep(*),
.is-dragging-global .grid-item-wrapper :deep(*) {
  pointer-events: none !important;
}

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

.deck-select {
  width: 200px;
  font-weight: 600;
}

.deck-actions {
  display: flex;
  gap: 0.25rem;
  margin-left: 0.5rem;
}

.deck-actions .icon-btn:disabled {
  opacity: 0.3;
}

.room-light-btn {
  margin-right: 1rem;
  font-size: 1.5rem;
  color: var(--text-muted);
}

.global-light-group {
  margin-right: 0;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--card-border);
}

.led-icon {
  color: var(--text-muted);
  font-size: 1.2rem;
}

.light-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.brightness-slider {
  width: 150px;
  min-width: 120px;
}

.effect-select {
  min-width: 120px;
  margin-left: 0.5rem;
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

.device-grid {
  display: grid;
  gap: 6px;
}

.device-slot,
.grid-item-wrapper {
  position: relative;
  cursor: grab;
  border-radius: 6px;
  transition:
    transform 0.15s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.15s ease;
}
.device-slot:active,
.grid-item-wrapper:active {
  cursor: grabbing;
}
.slot-hardware-index {
  position: absolute;
  top: -12px;
  left: -8px;
  background: var(--card-bg);
  color: var(--text-muted);
  font-size: 0.65rem;
  font-weight: bold;
  font-family: monospace;
  padding: 1px 4px;
  border-radius: 4px;
  border: 1px solid var(--card-border);
  z-index: 5;
  pointer-events: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.device-slot.is-selected {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

/* Drag Over animations */
.device-slot.is-drag-over,
.grid-item-wrapper.is-drag-over {
  transform: scale(1.08) !important;
  outline: 3px solid var(--primary) !important;
  outline-offset: 4px !important;
  box-shadow: 0 0 20px color-mix(in srgb, var(--primary) 60%, transparent) !important;
  z-index: 100 !important;
}

.empty-slot {
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.1);
}

.section-header h2 {
  font-size: 1.1rem;
  margin: 0;
}

.badge {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.library-search {
  margin-left: 1rem;
  width: 200px;
}

.fill-btn {
  background: transparent;
  color: var(--primary);
  border: 1px dashed var(--primary);
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-left: 0.5rem;
}
.fill-btn:hover {
  background: color-mix(in srgb, var(--primary) 10%, transparent);
}

.spacer {
  flex: 1;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--card-border);
}

.zoom-controls .plain-btn {
  color: var(--text-muted);
  font-size: 1.1rem;
}

.zoom-slider {
  width: 100px;
}

.zoom-text {
  font-size: 0.8rem;
  color: var(--text-muted);
  min-width: 3ch;
  text-align: right;
}

.interactive-grid {
  padding: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-content: flex-start;
  overflow-y: auto;
  flex: 1;
}

.grid-item-wrapper.is-in-preview {
  outline: 2px solid color-mix(in srgb, var(--primary) 60%, transparent);
  outline-offset: 4px;
}

.grid-item-wrapper:hover {
  transform: scale(1.02);
}

.grid-item-wrapper.is-selected {
  outline: 3px solid var(--primary);
  outline-offset: 4px;
}

.item-overlay {
  position: absolute;
  top: -12px;
  right: -12px;
  background: var(--primary);
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  z-index: 20;
}

.add-grid-item {
  padding: 0;
  box-shadow: none;
  border: 2px dashed var(--card-border);
  border-radius: 6px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  color: var(--text-muted);
  transition: all 0.2s;
  background: rgba(255, 255, 255, 0.02);
}

.add-grid-item:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: color-mix(in srgb, var(--primary) 5%, transparent);
}
.add-grid-item svg {
  font-size: 1.5rem;
}
/* 2D render settings over the deck */
.floating-controls {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 10;
}

.floating-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
  line-height: inherit;
  transition: all 0.2s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.floating-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-main);
}

.floating-btn.active {
  color: var(--primary);
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 10%, transparent);
}

.floating-btn svg {
  font-size: 1.2rem;
}

.settings-dropdown {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.settings-panel {
  margin-top: 0.5rem;
  background: color-mix(in srgb, var(--slate-900) 95%, transparent);
  backdrop-filter: blur(12px);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  padding: 1rem;
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
}

.setting-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.setting-field label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.setting-row-multi {
  display: flex;
  gap: 0.75rem;
}

.setting-row-multi .half {
  flex: 1;
}
</style>
