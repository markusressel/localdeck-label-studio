<script setup>
/** @import { Label, LabelStyle } from '../../types.js' */
import { computed, useTemplateRef } from 'vue'
import ColorPicker from '../ColorPicker.vue'
import CustomCheckbox from '../CustomCheckbox.vue'
import CustomInput from '../CustomInput.vue'
import NumberStepper from '../NumberStepper.vue'
import EditorSection from './EditorSection.vue'
import ResetPositionButton from './ResetPositionButton.vue'
import SlideDown from './SlideDown.vue'

const { label, defaults } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The project's default style (globalStyle of the store)
  defaults: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
})

// A patch with the changed fields of the label
const emit = defineEmits(['update'])

const inputRef = useTemplateRef('inputRef')
defineExpose({ selectText: () => inputRef.value?.select() })

const isMoved = computed(() => !!label.textOffsetX || !!label.textOffsetY)

const resetPosition = () => emit('update', { textOffsetX: 0, textOffsetY: 0 })

const isOverridden = computed({
  get: () => label.textSize !== null && label.textSize !== undefined,
  set: (on) =>
    emit('update', {
      textSize: on ? defaults.textSize : null,
      textColor: on ? defaults.textColor : null,
    }),
})
</script>

<template>
  <EditorSection title="Label Text" icon="mdi:format-text">
    <template #action>
      <ResetPositionButton v-if="isMoved" title="Reset text position" @click="resetPosition" />
    </template>

    <div class="control-group">
      <CustomInput
        ref="inputRef"
        :model-value="label.text"
        multiline
        aria-label="Label Text"
        placeholder="Press Enter for new lines..."
        rows="2"
        @update:model-value="emit('update', { text: $event })"
      />
    </div>

    <div class="control-row">
      <CustomCheckbox v-model="isOverridden" class="override-checkbox"
        >Override Global Text Style</CustomCheckbox
      >
    </div>

    <SlideDown>
      <div v-if="isOverridden" class="control-row mt-2">
        <div class="control-group half">
          <label>Text Size (px)</label>
          <NumberStepper
            aria-label="Text Size (px)"
            :model-value="label.textSize"
            :min="6"
            :max="32"
            :step="1"
            :default-val="defaults.textSize"
            @update:model-value="emit('update', { textSize: $event })"
          />
        </div>
        <div class="control-group half">
          <label>Text Color</label>
          <ColorPicker
            :model-value="label.textColor ?? defaults.textColor"
            aria-label="Text Color"
            @update:model-value="emit('update', { textColor: $event })"
          />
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
</style>
