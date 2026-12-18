<template>
  <div class="alert-box" :class="`alert-${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <div class="alert-icon" aria-hidden="true">
      <Icon :icon="iconName" />
    </div>
    <div class="alert-content">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { computed } from 'vue'

const ICONS = {
  warning: 'mdi:alert-outline',
  info: 'mdi:information-outline',
  error: 'mdi:alert-circle-outline',
  success: 'mdi:check-circle-outline'
}

const props = defineProps({
  // warning, info, error or success; an error is read out at once (role=alert)
  type: {
    type: String,
    default: 'warning'
  }
})

const iconName = computed(() => ICONS[props.type] || ICONS.warning)
</script>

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

/* Backgrounds and borders are the 500 shade of each color (src/colors.css) at 10% and 30%;
   the text is the light 400 shade, for the dark theme */
.alert-warning {
  background-color: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: var(--amber-400);
}

.alert-info {
  background-color: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.3);
  color: var(--blue-400);
}

.alert-error {
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: var(--red-400);
}

.alert-success {
  background-color: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: var(--emerald-400);
}
</style>
