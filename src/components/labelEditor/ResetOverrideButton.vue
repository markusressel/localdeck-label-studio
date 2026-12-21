<script setup>
import { Icon } from '@iconify/vue'

// The small square button that ends or resets an override; its height comes from the parent
defineProps({
  title: { type: String, required: true },
  icon: { type: String, required: true },
})
</script>

<template>
  <button type="button" class="icon-btn danger-text dashed-btn" :title="title" :aria-label="title">
    <Icon :icon="icon" />
  </button>
</template>

<style scoped>
.dashed-btn,
.dashed-btn:hover {
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.15);
}
.dashed-btn svg {
  font-size: 1.1rem;
}

.danger-text:hover {
  color: var(--danger);
}
</style>
