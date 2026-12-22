<script setup>
/** @import { Label } from '../../types.js' */
import { computed } from 'vue'
import CustomSlider from '../CustomSlider.vue'
import EditorSection from './EditorSection.vue'

const { label } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
})

// A patch with the changed fields of the label
const emit = defineEmits(['update'])

// In percent; 100 changes nothing and is saved as null
const UNCHANGED = 100
const orNull = (/** @type {number} */ percent) => (percent === UNCHANGED ? null : percent)

const contrast = computed({
  get: () => label.contrast ?? UNCHANGED,
  set: (percent) => emit('update', { contrast: orNull(percent) }),
})

const saturation = computed({
  get: () => label.saturation ?? UNCHANGED,
  set: (percent) => emit('update', { saturation: orNull(percent) }),
})
</script>

<template>
  <EditorSection title="Image Adjustments" icon="mdi:auto-fix">
    <div class="control-row">
      <div class="control-group half">
        <label>Contrast (%)</label>
        <CustomSlider v-model="contrast" aria-label="Contrast (%)" :min="0" :max="200" show-value />
      </div>
      <div class="control-group half">
        <label>Saturation (%)</label>
        <CustomSlider
          v-model="saturation"
          aria-label="Saturation (%)"
          :min="0"
          :max="200"
          show-value
        />
      </div>
    </div>
  </EditorSection>
</template>
