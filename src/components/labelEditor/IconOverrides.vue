<script setup>
/** @import { Label, LabelStyle } from '../../types.js' */
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import ColorPicker from '../ColorPicker.vue'
import CustomSwitch from '../CustomSwitch.vue'
import NumberStepper from '../NumberStepper.vue'
import ResetOverrideButton from './ResetOverrideButton.vue'

// The label's own icon size, color and shape, or the button that starts them
const { label, defaults } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The project's default style (globalStyle of the store)
  defaults: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
})

// A patch with the changed fields of the label
const emit = defineEmits(['update'])

// Flatten and the flips live in the same override block, so they count as part of it:
// the block stays visible while one of them is on, and × resets them too
const isOverridden = computed(
  () =>
    (label.iconSize !== null && label.iconSize !== undefined) ||
    !!label.iconFlatten ||
    !!label.iconFlipH ||
    !!label.iconFlipV,
)

const startOverride = () =>
  emit('update', { iconSize: defaults.iconSize, iconColor: defaults.iconColor })

const endOverride = () =>
  emit('update', {
    iconSize: null,
    iconColor: null,
    iconFlatten: null,
    iconFlipH: false,
    iconFlipV: false,
  })
</script>

<template>
  <div v-if="isOverridden" class="icon-overrides">
    <div class="icon-override-controls">
      <NumberStepper
        :model-value="label.iconSize"
        :min="10"
        :max="64"
        :default-val="defaults.iconSize"
        title="Icon Size"
        aria-label="Icon Size"
        @update:model-value="emit('update', { iconSize: $event })"
      />
      <ColorPicker
        :model-value="label.iconColor ?? defaults.iconColor"
        class="icon-color-picker"
        title="Icon Color"
        @update:model-value="emit('update', { iconColor: $event })"
      />
      <ResetOverrideButton
        class="close-overrides-btn"
        title="Reset Overrides"
        icon="mdi:close"
        @click="endOverride"
      />
    </div>
    <div class="switch-row">
      <span class="switch-label">Flatten to solid silhouette</span>
      <CustomSwitch
        :model-value="label.iconFlatten"
        aria-label="Flatten to solid silhouette"
        title="Forces complex/multi-colored icons into a flat shape"
        @update:model-value="emit('update', { iconFlatten: $event })"
      />
    </div>
    <div class="switch-row">
      <span class="switch-label">Flip Horizontal</span>
      <CustomSwitch
        :model-value="label.iconFlipH"
        aria-label="Flip Horizontal"
        @update:model-value="emit('update', { iconFlipH: $event })"
      />
    </div>
    <div class="switch-row">
      <span class="switch-label">Flip Vertical</span>
      <CustomSwitch
        :model-value="label.iconFlipV"
        aria-label="Flip Vertical"
        @update:model-value="emit('update', { iconFlipV: $event })"
      />
    </div>
  </div>

  <button v-else type="button" class="icon-overrides-enable" @click="startOverride">
    <Icon icon="mdi:pencil-outline" />
    Override Size/Color
  </button>
</template>

<style scoped>
.icon-overrides {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  justify-content: center;
}

.icon-override-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.icon-color-picker {
  flex: 1;
  border-radius: 8px;
}

.close-overrides-btn {
  align-self: flex-start;
  height: 32px;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0.25rem;
}

.switch-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.icon-overrides-enable {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0;
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 400;
  line-height: inherit;
  background: rgba(255, 255, 255, 0.02);
  box-shadow: none;
  transition: all 0.2s;
}

.icon-overrides-enable svg {
  font-size: 1.25rem;
}

.icon-overrides-enable:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: color-mix(in srgb, var(--primary) 5%, transparent);
}
</style>
