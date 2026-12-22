<script setup>
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { ref, computed, useTemplateRef } from 'vue'
import CustomInput from './CustomInput.vue'

// A small in-app replacement for window.confirm and window.prompt.
// With `initialValue` set it asks for a text, which must not be blank.
const { title, message, confirmLabel, danger, initialValue } = defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'OK' },
  danger: { type: Boolean, default: false },
  initialValue: { type: String, default: null },
})

const emit = defineEmits(['confirm', 'cancel'])

const withInput = computed(() => initialValue !== null)
// Only the first text of the field
// eslint-disable-next-line vue/no-setup-props-reactivity-loss
const text = ref(initialValue ?? '')
const canConfirm = computed(() => !withInput.value || text.value.trim() !== '')

const confirm = () => {
  if (!canConfirm.value) return
  emit('confirm', withInput.value ? text.value.trim() : undefined)
}

const confirmRef = useTemplateRef('confirmRef')
// The dialog focuses its first control and selects its text: right for the field, but without one it would be Cancel
const focusFirst = (/** @type {Event} */ e) => {
  if (withInput.value) return
  e.preventDefault()
  confirmRef.value?.focus()
}
</script>

<template>
  <!-- The parent shows and removes the whole dialog, so it is always open. Escape and a click beside it cancel -->
  <DialogRoot open @update:open="emit('cancel')">
    <DialogPortal>
      <DialogOverlay class="dialog-backdrop">
        <DialogContent class="dialog" @open-auto-focus="focusFirst">
          <DialogTitle class="dialog-title">{{ title }}</DialogTitle>
          <DialogDescription class="dialog-message">{{ message }}</DialogDescription>
          <CustomInput
            v-if="withInput"
            v-model="text"
            :aria-label="title"
            @keydown.enter.prevent="confirm"
          />
          <div class="dialog-actions">
            <button type="button" class="secondary" @click="emit('cancel')">Cancel</button>
            <button
              ref="confirmRef"
              type="button"
              :class="danger ? 'danger' : 'primary'"
              :disabled="!canConfirm"
              @click="confirm"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </DialogContent>
      </DialogOverlay>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.dialog {
  width: min(420px, calc(100vw - 2rem));
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  outline: none;
}

.dialog-title {
  font-size: 1.1rem;
}

.dialog-message {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.dialog-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
