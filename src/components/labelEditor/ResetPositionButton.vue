<script setup>
import { Icon } from '@iconify/vue'
</script>

<template>
  <button type="button" class="reset-pos-btn"><Icon icon="mdi:restore" /> Reset Pos</button>
</template>

<style scoped>
.reset-pos-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: inherit;
  line-height: inherit;
  color: var(--primary);
  background: var(--primary-transparent);
  border-radius: 4px;
  box-shadow: none;
}

.reset-pos-btn:hover {
  background: var(--primary-transparent);
}
</style>
