<script setup>
import { SliderRange, SliderRoot, SliderThumb } from 'reka-ui'
import { computed } from 'vue'
import { clamp, decimalsOf, roundToStep } from './formControls/numbers.js'

// Shown as min while unset
const model = defineModel({
  type: /** @type {import('vue').PropType<number | null>} */ (Number),
  default: null,
})

const { min, max, step, showValue, unit, ariaLabel } = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  showValue: { type: Boolean, default: false },
  unit: { type: String, default: '%' },
  // The name of the slider for screen readers
  ariaLabel: { type: String, default: undefined },
})

const value = computed(() =>
  typeof model.value === 'number' && Number.isFinite(model.value) ? model.value : min,
)

// As many decimals as the step has (0.05 shows 0.05, not 0.1), at least one for a value off the steps
const formattedValue = computed(() => {
  const v = value.value
  const text = Number.isInteger(v) ? String(v) : v.toFixed(Math.max(1, decimalsOf(step)))
  return text + unit
})

// Reka UI's sliders can have several values
const values = computed(() => [value.value])
const setValue = (/** @type {number[] | undefined} */ changed) => {
  if (changed) model.value = changed[0]
}

// Page Up / Page Down move by a tenth of the range. Reka UI moves ten steps, which can be the whole range
const PAGE_FRACTION = 10
const movePage = (/** @type {1 | -1} */ direction) => {
  const page = Math.max(step, roundToStep((max - min) / PAGE_FRACTION, step))
  model.value = clamp(roundToStep(value.value + direction * page, step), min, max)
}

// A right click opens the context menu as usual. Reka UI would move the slider
const onlyMainButton = (/** @type {PointerEvent} */ e) => {
  if (e.button !== 0) e.stopPropagation()
}
</script>

<template>
  <SliderRoot
    class="custom-slider-container"
    :model-value="values"
    :min="min"
    :max="max"
    :step="step"
    thumb-alignment="overflow"
    @update:model-value="setValue"
    @pointerdown.capture="onlyMainButton"
    @keydown.page-up.capture.stop.prevent="movePage(1)"
    @keydown.page-down.capture.stop.prevent="movePage(-1)"
  >
    <SliderRange class="slider-fill" />
    <SliderThumb class="slider-thumb" :aria-label="ariaLabel" :aria-valuetext="formattedValue" />
    <span v-if="showValue" class="slider-text">{{ formattedValue }}</span>
  </SliderRoot>
</template>

<style scoped>
.custom-slider-container {
  display: block;
  position: relative;
  width: 100%;
  height: 34px;
  cursor: pointer;
  touch-action: none;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 8px;
  border: 1px solid var(--card-border);
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
}

.custom-slider-container:has(:focus-visible) {
  border-color: var(--primary);
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.2),
    0 0 0 3px var(--primary-transparent);
}

/* The filled part ends where the value is, so the thumb itself is only for the keyboard and screen readers */
.slider-thumb {
  width: 0;
  height: 100%;
  outline: none;
}

.slider-fill {
  position: absolute;
  height: 100%;
  background: var(--primary);
  opacity: 0.8;
  transition:
    right 0.05s linear,
    opacity 0.2s;
}

.slider-fill::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  width: 3px;
  background: rgba(255, 255, 255, 0.6);
  transition: all 0.2s;
}

.custom-slider-container:hover .slider-fill {
  opacity: 1;
}

.custom-slider-container:hover .slider-fill::after,
.custom-slider-container:active .slider-fill::after {
  background: rgba(255, 255, 255, 1);
  width: 5px;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.4);
}

.slider-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
  pointer-events: none;
  z-index: 2;
}
</style>
