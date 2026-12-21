<script setup>
import { useTemplateRef } from 'vue'
import { usePointerDrag } from './usePointerDrag.js'

// A horizontal bar of the ColorPicker (brightness, alpha) with a value from 0 to 1
const model = defineModel({ type: Number, required: true })

defineProps({
  // CSS background of the bar
  background: { type: String, required: true },
  // A checkerboard under the background, for transparency
  checkered: { type: Boolean, default: false },
})

// Arrow keys move by 1%, Page Up / Page Down by 10%
const KEY_STEP = 0.01
const PAGE_STEP = 0.1

const trackRef = useTemplateRef('trackRef')

const clamp01 = (/** @type {number} */ n) => Math.min(1, Math.max(0, n))

const { start } = usePointerDrag((e) => {
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect || rect.width <= 0) return
  model.value = clamp01((e.clientX - rect.left) / rect.width)
})

const onPointerDown = (/** @type {PointerEvent} */ e) => {
  // The drag prevents the default of the press, which would have focused the bar
  trackRef.value?.focus()
  start(e)
}

const onKeydown = (/** @type {KeyboardEvent} */ e) => {
  /** @type {Record<string, number>} */
  const moves = {
    ArrowRight: KEY_STEP,
    ArrowUp: KEY_STEP,
    ArrowLeft: -KEY_STEP,
    ArrowDown: -KEY_STEP,
    PageUp: PAGE_STEP,
    PageDown: -PAGE_STEP,
  }
  let next
  if (e.key in moves) next = model.value + moves[e.key]
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = 1
  else return
  e.preventDefault()
  model.value = clamp01(Math.round(next * 100) / 100)
}
</script>

<template>
  <div
    ref="trackRef"
    class="color-slider"
    role="slider"
    tabindex="0"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(model * 100)"
    @pointerdown="onPointerDown"
    @keydown="onKeydown"
  >
    <div v-if="checkered" class="slider-bg checkered"></div>
    <div class="slider-bg" :style="{ background }"></div>
    <div class="slider-pointer" :style="{ left: model * 100 + '%' }"></div>
  </div>
</template>

<style scoped>
.color-slider {
  width: 100%;
  height: 14px;
  border-radius: 7px;
  position: relative;
  cursor: pointer;
  touch-action: none;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.color-slider:focus {
  outline: none;
}

.color-slider:focus-visible {
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.5),
    0 0 0 3px var(--primary-transparent);
}

.slider-bg {
  position: absolute;
  inset: 0;
  border-radius: 7px;
}

.checkered {
  background-image:
    linear-gradient(45deg, #ccc 25%, transparent 25%),
    linear-gradient(-45deg, #ccc 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #ccc 75%),
    linear-gradient(-45deg, transparent 75%, #ccc 75%);
  background-size: 8px 8px;
  background-position:
    0 0,
    0 4px,
    4px -4px,
    -4px 0px;
  background-color: white;
}

.slider-pointer {
  position: absolute;
  top: -2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  transform: translateX(-50%);
  pointer-events: none;
}
</style>
