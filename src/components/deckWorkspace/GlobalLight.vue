<script setup>
import { Icon } from '@iconify/vue'
import { LIGHT_EFFECT_OPTIONS } from '../../utils/lightEffects.js'
import ColorPicker from '../ColorPicker.vue'
import CustomSelect from '../CustomSelect.vue'
import CustomSlider from '../CustomSlider.vue'

// The light of every key whose label has no light of its own
const color = defineModel('color', { type: String, required: true })
const brightness = defineModel('brightness', { type: Number, required: true })
const effect = defineModel('effect', { type: String, required: true })
</script>

<template>
  <div class="setting-group global-light-group">
    <Icon icon="mdi:led-on" class="led-icon" />
    <div class="light-controls">
      <ColorPicker v-model="color" title="Global LED Color" />
      <div class="brightness-slider" title="Global Brightness">
        <CustomSlider
          v-model="brightness"
          aria-label="Global Brightness"
          :min="0"
          :max="100"
          show-value
        />
      </div>
      <CustomSelect
        v-model="effect"
        aria-label="Global Effect"
        :options="LIGHT_EFFECT_OPTIONS"
        class="effect-select"
      />
    </div>
  </div>
</template>

<style scoped>
.global-light-group {
  /* In a narrow window, the slider and the list get narrower */
  max-width: 100%;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--card-border);
}

.led-icon {
  color: var(--text-muted);
  font-size: 1.2rem;
}

.light-controls {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.brightness-slider {
  width: 150px;
  min-width: 70px;
}

.effect-select {
  width: 150px;
  min-width: 110px;
}
</style>
