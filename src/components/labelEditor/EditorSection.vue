<script setup>
import { Icon } from '@iconify/vue'

// One section of the label editor: its heading, and its fields in the default slot. What the
// `action` slot holds stands at the right end of the heading.
defineProps({
  title: { type: String, required: true },
  icon: { type: String, required: true },
})
</script>

<template>
  <div class="style-group">
    <div v-if="$slots.action" class="style-group-header split-header">
      <div class="header-title">
        <Icon :icon="icon" class="header-icon" />
        <span>{{ title }}</span>
      </div>
      <slot name="action"></slot>
    </div>
    <div v-else class="style-group-header">
      <Icon :icon="icon" class="header-icon" />
      <span>{{ title }}</span>
    </div>
    <slot></slot>
  </div>
</template>

<style scoped>
.split-header {
  justify-content: space-between;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
