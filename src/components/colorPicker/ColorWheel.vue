<script setup>
import { computed, useTemplateRef } from 'vue'
import { usePointerDrag } from './usePointerDrag.js'

// The hue/saturation circle of the ColorPicker: the angle is the hue, the distance from the
// middle the saturation. It is drawn at the current value (brightness).
const { hue, saturation, value, color } = defineProps({
  hue: { type: Number, required: true },
  saturation: { type: Number, required: true },
  value: { type: Number, required: true },
  // CSS color of the pointer: the current color
  color: { type: String, required: true },
})

const emit = defineEmits(['change'])

const circleRef = useTemplateRef('circleRef')

const pointerStyle = computed(() => {
  // Hue 0 (red) is at the top
  const angle = (hue - 90) * (Math.PI / 180)
  const radiusPercent = (saturation / 100) * 50
  return {
    left: 50 + radiusPercent * Math.cos(angle) + '%',
    top: 50 + radiusPercent * Math.sin(angle) + '%',
    backgroundColor: color,
  }
})

const { start } = usePointerDrag((e) => {
  const rect = circleRef.value?.getBoundingClientRect()
  if (!rect || rect.width <= 0) return
  const x = e.clientX - rect.left - rect.width / 2
  const y = e.clientY - rect.top - rect.height / 2
  const saturation = Math.min(1, Math.hypot(x, y) / (rect.width / 2)) * 100
  const hue = (((Math.atan2(y, x) * (180 / Math.PI) + 90) % 360) + 360) % 360
  emit('change', { h: hue, s: saturation })
})
</script>

<template>
  <div ref="circleRef" class="color-circle" @pointerdown="start">
    <div class="color-circle-saturation"></div>
    <div class="color-circle-value" :style="{ opacity: 1 - value / 100 }"></div>
    <div class="circle-pointer" :style="pointerStyle"></div>
  </div>
</template>

<style scoped>
.color-circle {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  position: relative;
  cursor: crosshair;
  touch-action: none;
  background: conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}
.color-circle-saturation {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle closest-side, #fff, transparent);
  pointer-events: none;
}
.color-circle-value {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #000;
  pointer-events: none;
}
.circle-pointer {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 2;
}
</style>
