<script setup>
/** @import { Label, PreviewSettings } from '../../types.js' */
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import LabelPreview from '../LabelPreview.vue'
import { setDragGhost } from './dragGhost.js'
import { readLabelDrag, writeLabelDrag } from './labelDrag.js'

// A place that shows a label, which can be dragged away and which takes a dropped one: a key of the deck or an entry
// of the label library

// Whether a label is being dragged, and the dropId of the tile it is over (null: none). All tiles share them
const isDragging = defineModel('isDragging', { type: Boolean, required: true })
const dropTarget = defineModel('dropTarget', {
  type: /** @type {import('vue').PropType<string | null>} */ (String),
  default: null,
})

const { label, dropId, dragSource } = defineProps({
  // null for an empty key
  label: { type: /** @type {import('vue').PropType<Label | null>} */ (Object), default: null },
  // The settings that are the same for all labels: props of LabelPreview.vue
  preview: {
    type: /** @type {import('vue').PropType<PreviewSettings>} */ (Object),
    required: true,
  },
  scale: { type: Number, required: true },
  isSelected: { type: Boolean, default: false },
  dropId: { type: String, required: true },
  // Where a drag of this label begins: 'library' or the position of the key
  dragSource: { type: String, default: 'library' },
})

// dropLabel({ labelId, fromSlot }): see readLabelDrag(). moveContent: see LabelPreview.vue
const emit = defineEmits(['dropLabel', 'moveContent'])

const isDropTarget = computed(() => dropTarget.value === dropId)

const startDrag = (/** @type {DragEvent} */ e) => {
  if (!label || !e.dataTransfer) return
  isDragging.value = true
  writeLabelDrag(e.dataTransfer, label.id, dragSource)
  setDragGhost(e, label.text)
}

const endDrag = () => {
  isDragging.value = false
  dropTarget.value = null
}

// Entering the next tile fires before leaving the last one: only clear our own highlight
const leave = () => {
  if (isDropTarget.value) dropTarget.value = null
}

const drop = (/** @type {DragEvent} */ e) => {
  dropTarget.value = null
  const dragged = e.dataTransfer && readLabelDrag(e.dataTransfer)
  if (dragged) emit('dropLabel', dragged)
}
</script>

<template>
  <!-- TODO: labels can only be selected with the mouse (the click listener comes from the parent); tiles that take the focus also need a new rule for Delete (see INTERACTIVE in useKeySelection.js) -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    :class="{ 'is-selected': isSelected, 'is-drag-over': isDropTarget }"
    :draggable="!!label"
    @dragstart="startDrag"
    @dragenter.prevent="dropTarget = dropId"
    @dragleave.prevent="leave"
    @dragend="endDrag"
    @dragover.prevent="dropTarget = dropId"
    @drop="drop"
  >
    <slot></slot>
    <LabelPreview
      v-if="label"
      v-bind="preview"
      :label="label"
      :scale="scale"
      @move-content="(labelId, changes) => emit('moveContent', labelId, changes)"
    />
    <div v-if="isSelected" class="item-overlay">
      <Icon icon="mdi:pencil" />
    </div>
  </div>
</template>

<style scoped>
/* The parents name their tiles: .device-slot is a key, .grid-item-wrapper an entry of the library */

/* Prevent dragleave flickering by making the content of keys and tiles un-hoverable during a drag */
.is-dragging-global .device-slot :deep(*),
.is-dragging-global .grid-item-wrapper :deep(*) {
  pointer-events: none !important;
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

/* Drag Over animations */
.device-slot.is-drag-over,
.grid-item-wrapper.is-drag-over {
  transform: scale(1.08) !important;
  outline: 3px solid var(--primary) !important;
  outline-offset: 4px !important;
  box-shadow: 0 0 20px color-mix(in srgb, var(--primary) 60%, transparent) !important;
  z-index: 100 !important;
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
</style>
