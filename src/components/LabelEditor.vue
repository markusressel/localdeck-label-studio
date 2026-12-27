<script setup>
/** @import { Label } from '../types.js' */
import { onMounted, useTemplateRef, watch } from 'vue'
import BackgroundSection from './labelEditor/BackgroundSection.vue'
import IconSection from './labelEditor/IconSection.vue'
import ImageAdjustmentsSection from './labelEditor/ImageAdjustmentsSection.vue'
import LightSection from './labelEditor/LightSection.vue'
import TextSection from './labelEditor/TextSection.vue'
import { useStore } from '../composables/useStore.js'
import { readImageFile } from '../utils/imageResize.js'

// The store's label object; all edits go through the store's updateLabel()
const { label } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
})

const { globalStyle, updateLabel, labelToFill } = useStore()

const update = (/** @type {Partial<Label>} */ patch) => updateLabel(label.id, patch)

// Large pictures are scaled down first, so they don't fill the browser's storage
const uploadImage = async (/** @type {File} */ file) => update({ image: await readImageFile(file) })

// A label that was just added, or F2 on a label: typing replaces its text. The parent makes an editor for each label
const textRef = useTemplateRef('textRef')
const fillText = () => {
  if (labelToFill.value !== label.id) return
  labelToFill.value = null
  textRef.value?.selectText()
}
onMounted(fillText)
watch(labelToFill, fillText)
</script>

<template>
  <div class="label-editor">
    <IconSection :label="label" :defaults="globalStyle" @update="update" @upload="uploadImage" />
    <TextSection
      ref="textRef"
      class="bordered-top"
      :label="label"
      :defaults="globalStyle"
      @update="update"
    />
    <BackgroundSection
      class="bordered-top"
      :label="label"
      :defaults="globalStyle"
      @update="update"
    />
    <LightSection class="bordered-top" :label="label" :defaults="globalStyle" @update="update" />
    <ImageAdjustmentsSection class="bordered-top" :label="label" @update="update" />
  </div>
</template>

<style scoped>
.label-editor {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
