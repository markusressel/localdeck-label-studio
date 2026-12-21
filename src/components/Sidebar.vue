<script setup>
import { computed, ref, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { Icon } from '@iconify/vue'
import { useStore } from '../composables/useStore.js'
import ColorPicker from './ColorPicker.vue'
import CustomSwitch from './CustomSwitch.vue'
import DragHandle from './DragHandle.vue'
import LabelEditor from './LabelEditor.vue'
import NumberStepper from './NumberStepper.vue'
import CustomSelect from './CustomSelect.vue'

const {
  globalTextSize,
  globalTextColor,
  globalIconSize,
  globalIconColor,
  globalIconFlatten,
  globalBackgroundColor,
  labelWidth,
  labelHeight,
  labelMaterial,
  matrixWidth,
  matrixHeight,
  selectedId,
  labelsById,
  duplicateSelected,
  removeSelected,
  globalPanelHeight,
} = useStore()

const MATERIAL_OPTIONS = [
  { value: 'transparent', label: 'Transparent Film' },
  { value: 'thin-paper', label: 'Thin Paper' },
  { value: 'thick-paper', label: 'Thick Paper' },
]

const selectedLabel = computed(
  () => (selectedId.value && labelsById.value.get(selectedId.value)) || null,
)

// Project Settings keeps at least this much; Edit Label below keeps the rest,
// at least DETAIL_MIN_SPACE with the gaps and the drag handle
const MIN_PANEL_HEIGHT = 150
const DETAIL_MIN_SPACE = 180
const sidebarRef = useTemplateRef('sidebarRef')
const sidebarHeight = ref(window.innerHeight)
const clampPanelHeight = (h) =>
  Math.max(MIN_PANEL_HEIGHT, Math.min(h, sidebarHeight.value - DETAIL_MIN_SPACE))

// Follows the window: a saved height that no longer fits is shown smaller
const shownGlobalPanelHeight = computed(() => clampPanelHeight(globalPanelHeight.value))

let sidebarObserver = null
onMounted(() => {
  const measure = () => {
    if (sidebarRef.value) sidebarHeight.value = sidebarRef.value.clientHeight
  }
  measure()
  sidebarObserver = new ResizeObserver(measure)
  sidebarObserver.observe(sidebarRef.value)
})
onUnmounted(() => sidebarObserver?.disconnect())

const onResize = (delta) => {
  globalPanelHeight.value = clampPanelHeight(shownGlobalPanelHeight.value + delta)
}
</script>

<template>
  <aside ref="sidebarRef" class="sidebar-section">
    <div
      class="editor-panel global-panel"
      :style="{ flex: selectedLabel ? `0 0 ${shownGlobalPanelHeight}px` : '1' }"
    >
      <div class="panel-header">
        <h2>Project Settings</h2>
      </div>
      <div class="panel-content">
        <div class="panel-body">
          <!-- Label Properties -->
          <div class="style-group">
            <div class="style-group-header">
              <Icon icon="mdi:ruler-square" class="header-icon" />
              <span>Label Properties</span>
            </div>
            <div class="control-row">
              <div class="control-group half">
                <label>Width (mm)</label>
                <NumberStepper
                  v-model="labelWidth"
                  aria-label="Width (mm)"
                  :min="1"
                  :max="100"
                  :step="0.1"
                />
              </div>
              <div class="control-group half">
                <label>Height (mm)</label>
                <NumberStepper
                  v-model="labelHeight"
                  aria-label="Height (mm)"
                  :min="1"
                  :max="100"
                  :step="0.1"
                />
              </div>
            </div>
            <div class="control-row mt-2">
              <div class="control-group">
                <label>Material</label>
                <CustomSelect v-model="labelMaterial" :options="MATERIAL_OPTIONS" />
              </div>
            </div>
          </div>

          <!-- Default Label Styles -->
          <div class="style-group bordered-top">
            <div class="style-group-header">
              <Icon icon="mdi:palette-swatch-outline" class="header-icon" />
              <span>Default Label Styles</span>
            </div>

            <div class="control-row mt-2">
              <div class="control-group half">
                <label>Text Size (px)</label>
                <NumberStepper
                  v-model="globalTextSize"
                  aria-label="Text Size (px)"
                  :min="6"
                  :max="32"
                  :step="1"
                  :default-val="10"
                />
              </div>
              <div class="control-group half">
                <label>Text Color</label>
                <ColorPicker v-model="globalTextColor" />
              </div>
            </div>

            <div class="control-row mt-2">
              <div class="control-group half">
                <label>Icon Size (px)</label>
                <NumberStepper
                  v-model="globalIconSize"
                  aria-label="Icon Size (px)"
                  :min="10"
                  :max="64"
                  :step="1"
                  :default-val="24"
                />
              </div>
              <div class="control-group half">
                <label>Icon Color</label>
                <ColorPicker v-model="globalIconColor" />
              </div>
            </div>

            <div class="control-row mt-2">
              <div class="control-group">
                <label>Background Color</label>
                <ColorPicker v-model="globalBackgroundColor" />
              </div>
            </div>

            <div class="control-row mt-2">
              <div class="switch-row">
                <span class="switch-label">Flatten icons to solid silhouette</span>
                <CustomSwitch
                  v-model="globalIconFlatten"
                  title="Forces complex/multi-colored icons into a flat shape"
                />
              </div>
            </div>
          </div>

          <!-- LocalDeck Hardware -->
          <div class="style-group bordered-top">
            <div class="style-group-header">
              <Icon icon="mdi:keyboard-variant" class="header-icon" />
              <span>LocalDeck Hardware</span>
            </div>

            <div class="control-row">
              <div class="control-group half">
                <label>Grid Columns</label>
                <NumberStepper
                  v-model="matrixWidth"
                  aria-label="Grid Columns"
                  :min="1"
                  :max="24"
                  :step="1"
                />
              </div>
              <div class="control-group half">
                <label>Grid Rows</label>
                <NumberStepper
                  v-model="matrixHeight"
                  aria-label="Grid Rows"
                  :min="1"
                  :max="24"
                  :step="1"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <DragHandle v-if="selectedLabel" @resize="onResize" />

    <div v-if="selectedLabel" class="editor-panel detail-panel">
      <div class="panel-header">
        <h2>Edit Label</h2>
        <div class="panel-actions">
          <button
            type="button"
            class="icon-btn"
            title="Duplicate Label"
            aria-label="Duplicate Label"
            @click="duplicateSelected"
          >
            <Icon icon="mdi:content-copy" />
          </button>
        </div>
      </div>

      <div class="panel-content">
        <div class="panel-body">
          <LabelEditor :key="selectedLabel.id" :label="selectedLabel" />

          <div class="delete-row">
            <button type="button" class="primary delete-label-btn" @click="removeSelected">
              <Icon icon="mdi:trash-can-outline" /> Delete Label
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state detail-panel">
      <Icon icon="mdi:cursor-default-click-outline" />
      <p>Select a label to edit its properties.</p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar-section {
  width: 400px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  height: 100%;
}

.global-panel {
  flex: none;
  height: auto;
  min-height: 150px;
}

.detail-panel {
  flex: 1;
  min-height: 0;
}

.editor-panel.detail-panel {
  min-height: 150px;
}

.editor-panel {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--card-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.1);
}

.panel-header h2 {
  font-size: 1.1rem;
  margin: 0;
}

.panel-actions {
  display: flex;
  gap: 0.25rem;
}

.panel-content {
  padding: 0;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.panel-body {
  padding: 1.5rem;
  flex: 1;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.switch-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.delete-row {
  margin-top: 1.5rem;
}

/* Red also on hover, where button.primary turns green */
button.primary.delete-label-btn {
  width: 100%;
  background: var(--danger);
  border-color: var(--danger);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}
</style>
