<script setup>
import { ref, onUnmounted } from 'vue'

defineProps({
  // What it changes, for screen readers
  label: { type: String, required: true },
  // The height it changes, and its limits, in px
  value: { type: Number, required: true },
  min: { type: Number, required: true },
  max: { type: Number, required: true },
})

// Emits resize(deltaY in px) while dragged or moved with Arrow Up/Down, and reset on double click or Enter
const emit = defineEmits(['resize', 'reset'])

// Arrow Up / Arrow Down move by this many pixels
const KEY_STEP_PX = 10

const isResizing = ref(false)
const lastY = ref(0)

const startResize = (/** @type {MouseEvent} */ e) => {
  if (e.button !== 0) return
  isResizing.value = true
  lastY.value = e.clientY
  document.body.style.cursor = 'row-resize'
  window.addEventListener('mousemove', doResize)
  window.addEventListener('mouseup', stopResize)
}

const doResize = (/** @type {MouseEvent} */ e) => {
  if (!isResizing.value) return
  // Use delta from last recorded position rather than e.movementY,
  // as e.movementY can be inconsistent across browsers and OS scaling
  const delta = e.clientY - lastY.value
  lastY.value = e.clientY
  emit('resize', delta)
}

const stopResize = () => {
  window.removeEventListener('mousemove', doResize)
  window.removeEventListener('mouseup', stopResize)
  if (!isResizing.value) return
  isResizing.value = false
  document.body.style.cursor = ''
}

const onKeydown = (/** @type {KeyboardEvent} */ e) => {
  if (e.key === 'ArrowUp') emit('resize', -KEY_STEP_PX)
  else if (e.key === 'ArrowDown') emit('resize', KEY_STEP_PX)
  else if (e.key === 'Enter') emit('reset')
  else return
  e.preventDefault()
}

// Removed in the middle of a drag: also give the page its cursor back
onUnmounted(stopResize)
</script>

<!-- eslint-disable vuejs-accessibility/no-static-element-interactions -- a separator that takes the focus is a control, which the rule doesn't know -->
<template>
  <div
    class="sidebar-resizer"
    :class="{ 'is-resizing': isResizing }"
    role="separator"
    aria-orientation="horizontal"
    :aria-label="label"
    :aria-valuenow="Math.round(value)"
    :aria-valuemin="Math.round(min)"
    :aria-valuemax="Math.round(max)"
    tabindex="0"
    @mousedown.prevent="startResize"
    @dblclick="emit('reset')"
    @keydown="onKeydown"
  >
    <div class="resizer-line"></div>
  </div>
</template>

<style scoped>
.sidebar-resizer {
  height: 12px;
  cursor: row-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: -0.75rem 0;
  z-index: 50;
}

.sidebar-resizer:focus {
  outline: none;
}

.sidebar-resizer:hover .resizer-line,
.sidebar-resizer:focus-visible .resizer-line,
.sidebar-resizer.is-resizing .resizer-line {
  background: var(--primary);
}

.resizer-line {
  height: 4px;
  width: 40px;
  background: var(--card-border);
  border-radius: 4px;
  transition: background 0.2s;
}
</style>
