<template>
  <div
    class="custom-slider-container"
    ref="trackRef"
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
    <div class="slider-text" v-if="showValue">{{ formattedValue }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { clamp, decimalsOf, roundToStep, snapToStep } from './formControls/numbers.js'

const props = defineProps({
  // Shown as min while unset
  modelValue: { type: Number, default: null },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  showValue: { type: Boolean, default: false },
  unit: { type: String, default: '%' }
})

const emit = defineEmits(['update:modelValue'])

// Page Up / Page Down move by a tenth of the range
const PAGE_FRACTION = 10

const trackRef = ref(null)
const isDragging = ref(false)

const value = computed(() => Number.isFinite(props.modelValue) ? props.modelValue : props.min)

// As many decimals as the step has (0.05 shows 0.05, not 0.1), at least one for a value off the steps
const formattedValue = computed(() => {
  const v = value.value
  const text = Number.isInteger(v) ? String(v) : v.toFixed(Math.max(1, decimalsOf(props.step)))
  return text + props.unit
})

const fillPercentage = computed(() => {
  const range = props.max - props.min
  if (range <= 0) return 100
  return ((clamp(value.value, props.min, props.max) - props.min) / range) * 100
})

const setValue = (raw) => {
  const next = clamp(snapToStep(raw, props.min, props.step), props.min, props.max)
  if (next !== props.modelValue) emit('update:modelValue', next)
}

const updateValueFromEvent = (clientX) => {
  if (!trackRef.value) return
  const rect = trackRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const x = clamp(clientX - rect.left, 0, rect.width)
  setValue(props.min + (x / rect.width) * (props.max - props.min))
}

const clientXOf = (e) => e.touches ? e.touches[0].clientX : e.clientX

const onMouseDown = (e) => {
  // Only the main button drags; a right click opens the context menu as usual
  if (e.button !== 0) return
  startDrag(e)
}

const startDrag = (e) => {
  isDragging.value = true
  updateValueFromEvent(clientXOf(e))

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('touchmove', onDrag, { passive: false })
  document.addEventListener('mouseup', stopDrag)
  document.addEventListener('touchend', stopDrag)
}

const onDrag = (e) => {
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

const onKeydown = (e) => {
  const page = Math.max(props.step, roundToStep((props.max - props.min) / PAGE_FRACTION, props.step))
  const moves = {
    ArrowRight: props.step,
    ArrowUp: props.step,
    ArrowLeft: -props.step,
    ArrowDown: -props.step,
    PageUp: page,
    PageDown: -page
  }
  if (e.key in moves) setValue(value.value + moves[e.key])
  else if (e.key === 'Home') setValue(props.min)
  else if (e.key === 'End') setValue(props.max)
  else return
  e.preventDefault()
}

// A slider removed in the middle of a drag must not leave its listeners behind
onBeforeUnmount(stopDrag)
</script>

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
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
}

.custom-slider-container:focus {
  outline: none;
}

.custom-slider-container:focus-visible {
  border-color: var(--primary);
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2), 0 0 0 3px var(--primary-transparent);
}

.slider-fill {
  height: 100%;
  background: var(--primary);
  opacity: 0.8;
  transition: width 0.05s linear, opacity 0.2s;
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
  box-shadow: -2px 0 8px rgba(0,0,0,0.4);
}

.slider-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  text-shadow: 0 1px 3px rgba(0,0,0,0.8);
  pointer-events: none;
  z-index: 2;
}
</style>
