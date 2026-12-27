<script setup>
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'

// The window of a dialog in the middle of the screen; the slot holds what is below the message
defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
})

const emit = defineEmits([
  // Escape or a click beside the dialog; it stays open until the parent removes it
  'dismiss',
  // The opening dialog is about to focus its first control; preventDefault() leaves the focus to the parent
  'focusFirst',
])
</script>

<template>
  <!-- The parent shows and removes the whole dialog, so it is always open -->
  <DialogRoot open @update:open="emit('dismiss')">
    <DialogPortal>
      <DialogOverlay class="dialog-backdrop">
        <DialogContent class="dialog" data-own-undo @open-auto-focus="emit('focusFirst', $event)">
          <DialogTitle class="dialog-title">{{ title }}</DialogTitle>
          <DialogDescription class="dialog-message">{{ message }}</DialogDescription>
          <slot></slot>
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
</style>
