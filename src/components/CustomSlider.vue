<script setup>
import { ref, computed, onBeforeUnmount, useTemplateRef } from 'vue'
import { clamp, decimalsOf, roundToStep, snapToStep } from './formControls/numbers.js'

// Shown as min while unset
const model = defineModel({
  type: /** @type {import('vue').PropType<number | null>} */ (Number),
  default: null,
})

const { min, max, step, showValue, unit } = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  showValue: { type: Boolean, default: false },
  unit: { type: String, default: '%' },
})

// Page Up / Page Down move by a tenth of the range
const PAGE_FRACTION = 10

const trackRef = useTemplateRef('trackRef')
const isDragging = ref(false)

const value = computed(() =>
  typeof model.value === 'number' && Number.isFinite(model.value) ? model.value : min,
)

// As many decimals as the step has (0.05 shows 0.05, not 0.1), at least one for a value off the steps
const formattedValue = computed(() => {
  const v = value.value
  const text = Number.isInteger(v) ? String(v) : v.toFixed(Math.max(1, decimalsOf(step)))
  return text + unit
})

const fillPercentage = computed(() => {
  const range = max - min
  if (range <= 0) return 100
  return ((clamp(value.value, min, max) - min) / range) * 100
})

const setValue = (/** @type {number} */ raw) => {
  const next = clamp(snapToStep(raw, min, step), min, max)
  if (next !== model.value) model.value = next
}

const updateValueFromEvent = (/** @type {number} */ clientX) => {
  if (!trackRef.value) return
  const rect = trackRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const x = clamp(clientX - rect.left, 0, rect.width)
  setValue(min + (x / rect.width) * (max - min))
}

const clientXOf = (/** @type {MouseEvent | TouchEvent} */ e) =>
  'touches' in e ? e.touches[0].clientX : e.clientX

const onMouseDown = (/** @type {MouseEvent} */ e) => {
  // Only the main button drags; a right click opens the context menu as usual
  if (e.button !== 0) return
  startDrag(e)
}

const startDrag = (/** @type {MouseEvent | TouchEvent} */ e) => {
  isDragging.value = true
  updateValueFromEvent(clientXOf(e))

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('touchmove', onDrag, { passive: false })
  document.addEventListener('mouseup', stopDrag)
  document.addEventListener('touchend', stopDrag)
}

const onDrag = (/** @type {MouseEvent | TouchEvent} */ e) => {
  if (!isDragging.value) return
  updateValueFromEvent(clientXOf(e))
}

const stopDrag = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('touchmove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
  document.removeEventListener('touchend', stopDrag)
}

const onKeydown = (/** @type {KeyboardEvent} */ e) => {
  const page = Math.max(step, roundToStep((max - min) / PAGE_FRACTION, step))
  /** @type {Record<string, number>} */
  const moves = {
    ArrowRight: step,
    ArrowUp: step,
    ArrowLeft: -step,
    ArrowDown: -step,
    PageUp: page,
    PageDown: -page,
  }
  if (e.key in moves) setValue(value.value + moves[e.key])
  else if (e.key === 'Home') setValue(min)
  else if (e.key === 'End') setValue(max)
  else return
  e.preventDefault()
}

// A slider removed in the middle of a drag must not leave its listeners behind
onBeforeUnmount(stopDrag)
</script>

<template>
  <div
    ref="trackRef"
    class="custom-slider-container"
    role="slider"
    tabindex="0"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-valuenow="value"
    :aria-valuetext="formattedValue"
    @mousedown="onMouseDown"
    @touchstart.prevent="startDrag"
    @keydown="onKeydown"
  >
    <div class="slider-fill" :style="{ width: fillPercentage + '%' }"></div>
    <div v-if="showValue" class="slider-text">{{ formattedValue }}</div>
  </div>
</template>

<style scoped>
.custom-slider-container {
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

.custom-slider-container:focus {
  outline: none;
}

.custom-slider-container:focus-visible {
  border-color: var(--primary);
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.2),
    0 0 0 3px var(--primary-transparent);
}

.slider-fill {
  height: 100%;
  background: var(--primary);
  opacity: 0.8;
  transition:
    width 0.05s linear,
    opacity 0.2s;
  position: relative;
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
