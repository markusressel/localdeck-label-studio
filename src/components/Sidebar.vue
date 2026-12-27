<script setup>
import { computed, useTemplateRef } from 'vue'
import { Icon } from '@iconify/vue'
import { usePanelHeight } from '../composables/usePanelHeight.js'
import { useStore } from '../composables/useStore.js'
import DragHandle from './DragHandle.vue'
import LabelEditor from './LabelEditor.vue'
import ProjectSettings from './ProjectSettings.vue'

const { selectedId, labelsById, duplicateSelected, removeSelected, globalPanelHeight } = useStore()

const selectedLabel = computed(
  () => (selectedId.value && labelsById.value.get(selectedId.value)) || null,
)

// Project Settings keeps at least `min`; Edit Label below keeps the rest, at least
// `reserved` with the gaps and the drag handle
const { shownHeight, resizeBy } = usePanelHeight({
  containerRef: useTemplateRef('sidebarRef'),
  height: globalPanelHeight,
  min: 150,
  reserved: 180,
})
</script>

<template>
  <aside ref="sidebarRef" class="sidebar-section">
    <div
      class="editor-panel global-panel"
      :style="{ flex: selectedLabel ? `0 0 ${shownHeight}px` : '1' }"
    >
      <div class="panel-header">
        <h2>Project Settings</h2>
      </div>
      <div class="panel-content">
        <div class="panel-body">
          <ProjectSettings />
        </div>
      </div>
    </div>
    <DragHandle v-if="selectedLabel" @resize="resizeBy" />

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
