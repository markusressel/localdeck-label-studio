<script setup>
/** @import { DeckKey, PreviewSettings } from '../../types.js' */
import { computed, useTemplateRef } from 'vue'
import { Icon } from '@iconify/vue'
import { capSizeStyle } from '../../utils/capSize.js'
import { labelName } from '../../utils/labelName.js'
import LabelTile from './LabelTile.vue'
import { useRovingFocus } from './useRovingFocus.js'
import { KEY_GAP } from './useDeckFit.js'

const isDragging = defineModel('isDragging', { type: Boolean, required: true })
const dropTarget = defineModel('dropTarget', {
  type: /** @type {import('vue').PropType<string | null>} */ (String),
  default: null,
})

const { keys, columns, preview, scale } = defineProps({
  // The keys row by row; `label` is null for an empty key, `number` is the printed one
  keys: {
    type: /** @type {import('vue').PropType<DeckKey[]>} */ (Array),
    required: true,
  },
  columns: { type: Number, required: true },
  // The key whose label is cut and leaves it when it is pasted, null for none
  cutSlot: { type: /** @type {import('vue').PropType<number | null>} */ (Number), default: null },
  // How large the keys are drawn, 1 is the real size
  scale: { type: Number, required: true },
  // See LabelTile.vue
  preview: {
    type: /** @type {import('vue').PropType<PreviewSettings>} */ (Object),
    required: true,
  },
})

// select(key), dropLabel({ labelId, fromSlot }, slot), command(name, key): see tileCommand.js. moveContent: see LabelPreview.vue
const emit = defineEmits(['select', 'dropLabel', 'moveContent', 'command'])

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${columns}, max-content)`,
  gap: `${KEY_GAP}px`,
}))
// A key without a label has nothing that gives it its size
const emptyKeyStyle = computed(() => capSizeStyle(preview.width, preview.height, scale))

const { tileFocus } = useRovingFocus(useTemplateRef('gridRef'), () => keys.length)

const keyName = (/** @type {DeckKey} */ { number, label }) =>
  `Key ${number}: ${label ? labelName(label) : 'empty'}`
</script>

<template>
  <div
    ref="gridRef"
    class="device-grid"
    :style="gridStyle"
    role="group"
    aria-label="Keys of the deck"
  >
    <LabelTile
      v-for="key in keys"
      :key="'deck-slot-' + key.index"
      v-model:is-dragging="isDragging"
      v-model:drop-target="dropTarget"
      class="device-slot"
      :class="{ 'empty-slot': !key.label, 'is-cut': cutSlot === key.index }"
      v-bind="tileFocus(key.index)"
      :aria-label="keyName(key)"
      :title="key.label ? null : 'Click to add a label'"
      :style="key.label ? null : emptyKeyStyle"
      :label="key.label"
      :preview="preview"
      :scale="scale"
      :is-selected="key.isSelected"
      :drop-id="'deck-' + key.index"
      :drag-source="String(key.index)"
      @click="emit('select', key)"
      @drop-label="emit('dropLabel', $event, key.index)"
      @command="emit('command', $event, key)"
      @move-content="(labelId, changes) => emit('moveContent', labelId, changes)"
    >
      <!-- The space keeps the number apart from the text of the label, for voice control -->
      <div class="slot-hardware-index">{{ `${key.number} ` }}</div>
      <Icon v-if="!key.label" icon="mdi:plus" class="add-hint" />
    </LabelTile>
  </div>
</template>

<style scoped>
.device-grid {
  display: grid;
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

.empty-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.1);
}

.is-cut {
  opacity: 0.5;
}

.add-hint {
  font-size: 1.5rem;
  color: var(--text-muted);
  opacity: 0.35;
}

.empty-slot:hover {
  border-color: var(--primary);
}

.empty-slot:hover .add-hint {
  color: var(--primary);
  opacity: 1;
}
</style>
