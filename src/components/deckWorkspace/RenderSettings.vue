<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import NumberStepper from '../NumberStepper.vue'

const intensity = defineModel('intensity', { type: Number, required: true })
const translucency = defineModel('translucency', { type: Number, required: true })
const falloff = defineModel('falloff', { type: Number, required: true })

const isOpen = ref(false)
</script>

<template>
  <div>
    <div class="settings-dropdown">
      <button
        type="button"
        class="floating-btn"
        :class="{ active: isOpen }"
        title="2D Render Settings"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        <Icon icon="mdi:cog" />
        <span>2D Render Settings</span>
        <Icon :icon="isOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'" />
      </button>

      <div v-if="isOpen" class="settings-panel">
        <div
          class="setting-field"
          title="Scales the light of every LED: cap walls, label and the glow on the case"
        >
          <label>LED Intensity (0-2)</label>
          <NumberStepper
            v-model="intensity"
            aria-label="LED Intensity (0-2)"
            :min="0"
            :max="2"
            :step="0.05"
            :default-val="1"
          />
        </div>

        <div class="setting-row-multi">
          <div
            class="setting-field half"
            title="How much LED light passes through the label. Set by the label material"
          >
            <label>Translucency</label>
            <NumberStepper
              v-model="translucency"
              aria-label="Translucency"
              :min="0"
              :max="1"
              :step="0.01"
              :default-val="1"
            />
          </div>
          <div
            class="setting-field half"
            title="How far the label scatters the light. Set by the label material"
          >
            <label>Diffusion (px)</label>
            <NumberStepper
              v-model="falloff"
              aria-label="Diffusion (px)"
              :min="0"
              :max="20"
              :step="1"
              :default-val="0"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.floating-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
  line-height: inherit;
  transition: all 0.2s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.floating-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-main);
}

.floating-btn.active {
  color: var(--primary);
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 10%, transparent);
}

.floating-btn svg {
  font-size: 1.2rem;
}

.settings-dropdown {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.settings-panel {
  margin-top: 0.5rem;
  background: color-mix(in srgb, var(--slate-900) 95%, transparent);
  backdrop-filter: blur(12px);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  padding: 1rem;
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
}

.setting-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.setting-field label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.setting-row-multi {
  display: flex;
  gap: 0.75rem;
}

.setting-row-multi .half {
  flex: 1;
}
</style>
