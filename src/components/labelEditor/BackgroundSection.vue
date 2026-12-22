<script setup>
/** @import { Label, LabelStyle } from '../../types.js' */
import { computed } from 'vue'
import ColorPicker from '../ColorPicker.vue'
import CustomCheckbox from '../CustomCheckbox.vue'
import EditorSection from './EditorSection.vue'
import SlideDown from './SlideDown.vue'

const { label, defaults } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The project's default style (globalStyle of the store)
  defaults: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
})

// A patch with the changed fields of the label
const emit = defineEmits(['update'])

const isOverridden = computed({
  get: () => label.backgroundColor !== null && label.backgroundColor !== undefined,
  set: (on) =>
    emit('update', { backgroundColor: on ? defaults.backgroundColor || '#000000' : null }),
})

const setBlackLabel = () =>
  emit('update', {
    backgroundColor: '#000000',
    iconColor: '#ffffff',
    iconSize: label.iconSize ?? defaults.iconSize,
    textColor: '#ffffff',
    textSize: label.textSize ?? defaults.textSize,
  })
</script>

<template>
  <EditorSection title="Background" icon="mdi:palette-outline">
    <div class="control-row">
      <CustomCheckbox v-model="isOverridden" class="override-checkbox"
        >Override Global Background</CustomCheckbox
      >
    </div>
    <SlideDown>
      <div v-if="isOverridden" class="control-row mt-2">
        <div class="control-group">
          <label>Background Color</label>
          <ColorPicker
            :model-value="label.backgroundColor"
            aria-label="Background Color"
            @update:model-value="emit('update', { backgroundColor: $event })"
          />
        </div>
        <div class="control-group half">
          <label>Quick Presets</label>
          <div class="presets">
            <button type="button" class="icon-btn preset-btn" @click="setBlackLabel">
              Invert (Black)
            </button>
          </div>
        </div>
      </div>
    </SlideDown>
  </EditorSection>
</template>

<style scoped>
.override-checkbox {
  margin-bottom: 0.5rem;
  color: var(--text-muted);
}

.presets {
  display: flex;
  gap: 0.5rem;
}

.preset-btn,
.preset-btn:hover {
  flex: 1;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  font-size: 0.75rem;
  background: var(--input-bg);
}
</style>
