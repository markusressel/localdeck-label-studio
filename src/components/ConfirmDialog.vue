<script setup>
import { ref, computed, useTemplateRef } from 'vue'
import CustomInput from './CustomInput.vue'
import DialogFrame from './DialogFrame.vue'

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
  <DialogFrame
    :title="title"
    :message="message"
    @dismiss="emit('cancel')"
    @focus-first="focusFirst"
  >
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
  </DialogFrame>
</template>

<style scoped>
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
