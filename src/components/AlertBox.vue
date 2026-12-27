<script setup>
import { Icon } from '@iconify/vue'
import { computed } from 'vue'

const { type } = defineProps({
  // Shows a button that emits close; the parent then removes the box
  closable: { type: Boolean, default: false },
  // warning, info, error or success; an error is read out at once (role=alert)
  type: {
    type: /** @type {import('vue').PropType<'warning' | 'info' | 'error' | 'success'>} */ (String),
    default: 'warning',
  },
})

const emit = defineEmits(['close'])

const ICONS = {
  warning: 'mdi:alert-outline',
  info: 'mdi:information-outline',
  error: 'mdi:alert-circle-outline',
  success: 'mdi:check-circle-outline',
}

const iconName = computed(() => ICONS[type] || ICONS.warning)
</script>

<template>
  <div class="alert-box" :class="`alert-${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <div class="alert-icon" aria-hidden="true">
      <Icon :icon="iconName" />
    </div>
    <div class="alert-content">
      <slot></slot>
    </div>
    <button
      v-if="closable"
      type="button"
      class="plain-btn close-btn"
      title="Close"
      aria-label="Close"
      @click="emit('close')"
    >
      <Icon icon="mdi:close" />
    </button>
  </div>
</template>

<style scoped>
.alert-box {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  line-height: 1.4;
  margin-bottom: 0.5rem;
}

.alert-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-content {
  flex: 1;
}

.close-btn {
  color: inherit;
  font-size: 1.1rem;
}

/* Backgrounds and borders are the 500 shade of each color (src/colors.css) at 10% and 30%;
   the text is the light 400 shade, for the dark theme */
.alert-warning {
  background-color: color-mix(in srgb, var(--amber-500) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--amber-500) 30%, transparent);
  color: var(--amber-400);
}

.alert-info {
  background-color: color-mix(in srgb, var(--blue-500) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--blue-500) 30%, transparent);
  color: var(--blue-400);
}

.alert-error {
  background-color: color-mix(in srgb, var(--red-500) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--red-500) 30%, transparent);
  color: var(--red-400);
}

.alert-success {
  background-color: color-mix(in srgb, var(--emerald-500) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--emerald-500) 30%, transparent);
  color: var(--emerald-400);
}
</style>
