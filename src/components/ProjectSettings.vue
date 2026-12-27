<script setup>
import { Icon } from '@iconify/vue'
import { useStore } from '../composables/useStore.js'
import ColorPicker from './ColorPicker.vue'
import CustomSelect from './CustomSelect.vue'
import CustomSwitch from './CustomSwitch.vue'
import NumberStepper from './NumberStepper.vue'
import LookButtons from './projectSettings/LookButtons.vue'

const {
  globalTextSize,
  globalTextColor,
  globalIconSize,
  globalIconColor,
  globalIconFlatten,
  globalBackgroundColor,
  look,
  applyLook,
  labelWidth,
  labelHeight,
  labelMaterial,
  matrixWidth,
  matrixHeight,
} = useStore()

const MATERIAL_OPTIONS = [
  { value: 'transparent', label: 'Transparent Film' },
  { value: 'thin-paper', label: 'Thin Paper' },
  { value: 'thick-paper', label: 'Thick Paper' },
]
</script>

<template>
  <div class="project-settings">
    <!-- Label Properties -->
    <div class="style-group">
      <div class="style-group-header">
        <Icon icon="mdi:ruler-square" class="header-icon" />
        <span>Label Properties</span>
      </div>
      <div class="control-row">
        <div class="control-group half">
          <label>Width (mm)</label>
          <NumberStepper
            v-model="labelWidth"
            aria-label="Width (mm)"
            :min="1"
            :max="100"
            :step="0.1"
          />
        </div>
        <div class="control-group half">
          <label>Height (mm)</label>
          <NumberStepper
            v-model="labelHeight"
            aria-label="Height (mm)"
            :min="1"
            :max="100"
            :step="0.1"
          />
        </div>
      </div>
      <div class="control-row mt-2">
        <div class="control-group">
          <label>Material</label>
          <CustomSelect v-model="labelMaterial" aria-label="Material" :options="MATERIAL_OPTIONS" />
        </div>
      </div>
    </div>

    <!-- Default Label Styles -->
    <div class="style-group bordered-top">
      <div class="style-group-header">
        <Icon icon="mdi:palette-swatch-outline" class="header-icon" />
        <span>Default Label Styles</span>
      </div>

      <LookButtons :look="look" @choose="applyLook" />

      <div class="control-row mt-2">
        <div class="control-group half">
          <label>Text Size (px)</label>
          <NumberStepper
            v-model="globalTextSize"
            aria-label="Text Size (px)"
            :min="6"
            :max="32"
            :step="1"
            :default-val="10"
          />
        </div>
        <div class="control-group half">
          <label>Text Color</label>
          <ColorPicker v-model="globalTextColor" aria-label="Text Color" />
        </div>
      </div>

      <div class="control-row mt-2">
        <div class="control-group half">
          <label>Icon Size (px)</label>
          <NumberStepper
            v-model="globalIconSize"
            aria-label="Icon Size (px)"
            :min="10"
            :max="64"
            :step="1"
            :default-val="24"
          />
        </div>
        <div class="control-group half">
          <label>Icon Color</label>
          <ColorPicker v-model="globalIconColor" aria-label="Icon Color" />
        </div>
      </div>

      <div class="control-row mt-2">
        <div class="control-group">
          <label>Background Color</label>
          <ColorPicker v-model="globalBackgroundColor" aria-label="Background Color" />
        </div>
      </div>

      <div class="control-row mt-2">
        <div class="switch-row">
          <span class="switch-label">Flatten icons to solid silhouette</span>
          <CustomSwitch
            v-model="globalIconFlatten"
            aria-label="Flatten icons to solid silhouette"
            title="Forces complex/multi-colored icons into a flat shape"
          />
        </div>
      </div>
    </div>

    <!-- LocalDeck Hardware -->
    <div class="style-group bordered-top">
      <div class="style-group-header">
        <Icon icon="mdi:keyboard-variant" class="header-icon" />
        <span>LocalDeck Hardware</span>
      </div>

      <div class="control-row">
        <div class="control-group half">
          <label>Grid Columns</label>
          <NumberStepper
            v-model="matrixWidth"
            aria-label="Grid Columns"
            :min="1"
            :max="24"
            :step="1"
          />
        </div>
        <div class="control-group half">
          <label>Grid Rows</label>
          <NumberStepper
            v-model="matrixHeight"
            aria-label="Grid Rows"
            :min="1"
            :max="24"
            :step="1"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.switch-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
