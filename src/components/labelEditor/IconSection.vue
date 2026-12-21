<script setup>
/** @import { Label, LabelStyle } from '../../types.js' */
import { computed } from 'vue'
import IconPicker from '../IconPicker.vue'
import EditorSection from './EditorSection.vue'
import IconOverrides from './IconOverrides.vue'
import ImageUpload from './ImageUpload.vue'
import LargeIconPreview from './LargeIconPreview.vue'
import ResetPositionButton from './ResetPositionButton.vue'
import { resolveLabelStyle } from '../../utils/labelStyle.js'

const { label, defaults } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The project's default style (globalStyle of the store)
  defaults: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
})

const emit = defineEmits([
  // A patch with the changed fields of the label
  'update',
  // The chosen picture file. The parent reads it: that takes a while, and an emit is lost once
  // this component is gone because another label was selected
  'upload',
])

const style = computed(() => resolveLabelStyle(label, defaults))

const isMoved = computed(() => !!label.iconOffsetX || !!label.iconOffsetY)

const resetPosition = () => emit('update', { iconOffsetX: 0, iconOffsetY: 0 })
</script>

<template>
  <EditorSection title="Icon / Image" icon="mdi:star-outline">
    <template #action>
      <ResetPositionButton v-if="isMoved" title="Reset icon position" @click="resetPosition" />
    </template>

    <div class="control-group">
      <div class="icon-row">
        <LargeIconPreview :icon="label.icon" :color="style.iconColor" :flat="style.iconFlatten" />
        <IconOverrides :label="label" :defaults="defaults" @update="emit('update', $event)" />
      </div>

      <IconPicker
        :model-value="label.icon"
        @update:model-value="emit('update', { icon: $event })"
      />

      <ImageUpload
        :has-image="!!label.image"
        @upload="emit('upload', $event)"
        @remove="emit('update', { image: null })"
      />
    </div>
  </EditorSection>
</template>

<style scoped>
.icon-row {
  display: flex;
  gap: 0.75rem;
  align-items: stretch;
  margin-bottom: 0.5rem;
}
/* The overrides take the room next to the preview */
.icon-row > :last-child {
  flex: 1;
}
</style>
