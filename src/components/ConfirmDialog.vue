<script setup>
import { ref, computed, onMounted, nextTick, useId, useTemplateRef } from 'vue'
import CustomInput from './CustomInput.vue'

// A small in-app replacement for window.confirm and window.prompt.
// With `initialValue` set it asks for a text, which must not be blank.
const { title, message, confirmLabel, danger, initialValue } = defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'OK' },
  danger: { type: Boolean, default: false },
  initialValue: { type: String, default: null },
})

const emit = defineEmits(['confirm', 'cancel'])

const titleId = useId()
const withInput = computed(() => initialValue !== null)
// Only the first text of the field
// eslint-disable-next-line vue/no-setup-props-reactivity-loss
const text = ref(initialValue ?? '')
const canConfirm = computed(() => !withInput.value || text.value.trim() !== '')

const confirm = () => {
  if (!canConfirm.value) return
  emit('confirm', withInput.value ? text.value.trim() : undefined)
}

const inputRef = useTemplateRef('inputRef')
const confirmRef = useTemplateRef('confirmRef')
onMounted(async () => {
  await nextTick()
  if (withInput.value) inputRef.value?.select()
  else confirmRef.value?.focus()
})
</script>

<template>
  <Teleport to="body">
    <!-- A click beside the dialog cancels it, as Escape and the Cancel button do -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div class="dialog-backdrop" @mousedown.self="emit('cancel')">
      <!-- The keys of the dialog: Escape cancels, Enter confirms -->
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        @keydown.esc.stop="emit('cancel')"
        @keydown.enter.prevent="confirm"
      >
        <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
        <p v-if="message" class="dialog-message">{{ message }}</p>
        <CustomInput v-if="withInput" ref="inputRef" v-model="text" :aria-label="title" />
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
      </div>
    </div>
  </Teleport>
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
