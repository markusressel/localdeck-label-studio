<script setup>
import { Icon } from '@iconify/vue'
import { shallowRef, useTemplateRef } from 'vue'
import AlertBox from './AlertBox.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import DialogFrame from './DialogFrame.vue'

// Asks what to do with a saved project that can't be read. It has no Cancel, and Escape doesn't close it:
// the app has no project to show until the user decides.
defineProps({
  // The last chosen file held no project
  importFailed: { type: Boolean, default: false },
})

const emit = defineEmits([
  // A project file to open instead: File
  'import',
  'download',
  'startNew',
])

const isConfirmingNew = shallowRef(false)

const fileInputRef = useTemplateRef('fileInputRef')
const chooseFile = () => fileInputRef.value?.click()

const onFileChosen = (/** @type {Event} */ e) => {
  const input = /** @type {HTMLInputElement} */ (e.target)
  const file = input.files?.[0]
  if (file) emit('import', file)
  // Lets the same file be chosen again
  input.value = ''
}
</script>

<template>
  <ConfirmDialog
    v-if="isConfirmingNew"
    title="Delete the damaged project?"
    message="Its labels, decks and settings are then gone for good, unless you downloaded the damaged data before."
    confirm-label="Delete and start new"
    danger
    @confirm="emit('startNew')"
    @cancel="isConfirmingNew = false"
  />
  <DialogFrame
    v-else
    title="Your saved project can't be read"
    message="This browser holds a project of yours, but its data is damaged. The app changes nothing until you choose. You can also close this page and decide later."
  >
    <AlertBox v-if="importFailed" type="error">
      This file holds no project. Choose a file that you saved with <strong>Export</strong>.
    </AlertBox>
    <div class="choices">
      <button type="button" class="secondary choice" @click="chooseFile">
        <Icon icon="mdi:import" class="choice-icon" />
        <span class="choice-text">
          <strong>Import a backup</strong>
          <small
            >Opens a project file that you exported before, in place of the damaged project.</small
          >
        </span>
      </button>
      <button type="button" class="secondary choice" @click="emit('download')">
        <Icon icon="mdi:download" class="choice-icon" />
        <span class="choice-text">
          <strong>Download the damaged data</strong>
          <small>Keeps it as a file, so that it may be repaired. Then choose how to go on.</small>
        </span>
      </button>
      <button type="button" class="secondary choice" @click="isConfirmingNew = true">
        <Icon icon="mdi:delete-outline" class="choice-icon choice-icon-danger" />
        <span class="choice-text">
          <strong>Start a new project</strong>
          <small>Deletes the damaged project. The app asks once more before it does.</small>
        </span>
      </button>
    </div>
    <input
      ref="fileInputRef"
      type="file"
      accept=".json"
      aria-label="Backup file"
      hidden
      @change="onFileChosen"
    />
  </DialogFrame>
</template>

<style scoped>
.choices {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.choice {
  display: flex;
  justify-content: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  text-align: left;
}

.choice-icon {
  flex-shrink: 0;
  font-size: 1.5rem;
}

.choice-icon-danger {
  color: var(--danger);
}

.choice-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.choice-text small {
  font-weight: 400;
  color: var(--text-muted);
}
</style>
