<script setup>
import { Icon } from '@iconify/vue'

defineProps({
  // The label has a picture, which can be removed
  hasImage: { type: Boolean, default: false },
})

const emit = defineEmits(['upload', 'remove'])

const onFileChange = (/** @type {Event} */ event) => {
  const input = /** @type {HTMLInputElement} */ (event.target)
  const file = input.files?.[0]
  // Reset so choosing the same file again (e.g. after Remove) fires a change event
  input.value = ''
  if (file) emit('upload', file)
}
</script>

<template>
  <div class="file-upload-wrapper mt-2">
    <input
      id="image-upload"
      type="file"
      accept="image/*"
      class="file-input"
      @change="onFileChange"
    />
    <label for="image-upload" class="file-label">
      <Icon icon="mdi:upload" /> Or upload custom image
    </label>
  </div>
  <div v-if="hasImage" class="mt-2 image-loaded">
    Custom image loaded.
    <a href="#" class="danger-text" @click.prevent="emit('remove')">Remove</a>
  </div>
</template>

<style scoped>
.file-upload-wrapper {
  position: relative;
  overflow: hidden;
  display: inline-block;
  width: 100%;
}

.file-input {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.file-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed var(--card-border);
  border-radius: 6px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
  box-sizing: border-box;
}

.file-upload-wrapper:hover .file-label,
.file-input:focus-visible + .file-label {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-transparent);
}

.image-loaded {
  font-size: 0.85rem;
  text-align: center;
  color: var(--text-muted);
}

.danger-text:hover {
  color: var(--danger);
}
</style>
