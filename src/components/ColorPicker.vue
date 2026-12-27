<script setup>
/** @import { Rgba } from './colorPicker/colorMath.js' */
import { ref, watch, computed, useId, useTemplateRef } from 'vue'
import NumberStepper from './NumberStepper.vue'
import ColorWheel from './colorPicker/ColorWheel.vue'
import ColorSlider from './colorPicker/ColorSlider.vue'
import {
  TRANSPARENT,
  parseHex,
  toHex,
  normalizeColor,
  isSameColor,
  rgbToHsv,
  hsvToRgb,
  cssRgb,
} from './colorPicker/colorMath.js'
import { SWATCHES } from './colorPicker/swatches.js'
import { usePopover } from './popover/usePopover.js'

// #RGB, #RGBA, #RRGGBB, #RRGGBBAA or 'transparent'. The picker writes #rrggbbaa,
// a preset as it is listed below, or 'transparent'.
const model = defineModel({
  type: /** @type {import('vue').PropType<string | null>} */ (String),
  default: '#10b981',
})

// The name of the button for screen readers; without it, the title is
const { ariaLabel } = defineProps({ ariaLabel: { type: String, default: undefined } })

/** @type {{ key: keyof Rgba, label: string }[]} */
const CHANNELS = [
  { key: 'r', label: 'R' },
  { key: 'g', label: 'G' },
  { key: 'b', label: 'B' },
  { key: 'a', label: 'A' },
]

const hexId = useId()
const pickerRef = useTemplateRef('pickerRef')
const triggerRef = useTemplateRef('triggerRef')
const dropdownRef = useTemplateRef('dropdownRef')
const bodyRef = useTemplateRef('bodyRef')

// The color being edited. hsv is kept apart from rgb so the hue survives a gray or black color.
const rgb = ref({ r: 0, g: 0, b: 0 })
const hsv = ref({ h: 0, s: 0, v: 0 })
const alpha = ref(1)
const hexInput = ref('')

const alphaByte = computed(() => Math.round(alpha.value * 255))
// From black to the color at full brightness
const brightnessGradient = computed(
  () => `linear-gradient(to right, #000000, ${cssRgb(hsvToRgb({ ...hsv.value, v: 100 }))})`,
)
const alphaGradient = computed(() => `linear-gradient(to right, transparent, ${cssRgb(rgb.value)})`)

// How a color reads in the HEX field
const displayText = (/** @type {string | null} */ color) => normalizeColor(color) ?? (color || '')

// Takes over a color from outside; 'transparent' and what isn't a color keep the channels
const syncFrom = (/** @type {string | null} */ color) => {
  hexInput.value = displayText(color)
  const rgba = parseHex(color)
  if (!rgba) return
  rgb.value = { r: rgba.r, g: rgba.g, b: rgba.b }
  alpha.value = rgba.a
  hsv.value = rgbToHsv(rgba)
}

// The first color; the watcher below takes over later ones
// eslint-disable-next-line vue/no-ref-object-reactivity-loss
syncFrom(model.value)

// The value last sent to the parent: when it comes back as modelValue, the state already has it
// (and still knows the hue of a gray). Any other new value, e.g. undo or another label, is taken over.
/** @type {string | null} */
let lastEmitted = null
watch(model, (color) => {
  if (color === lastEmitted) return
  lastEmitted = null
  syncFrom(color)
})

// What the parent has, or will have once it took the value just sent
const currentValue = () => lastEmitted ?? model.value

const emitColor = (/** @type {string} */ color) => {
  lastEmitted = color
  hexInput.value = displayText(color)
  model.value = color
}

const emitCurrent = () => emitColor(toHex({ ...rgb.value, a: alpha.value }))

const applyHsv = () => {
  rgb.value = hsvToRgb(hsv.value)
  emitCurrent()
}

const setHueSaturation = (/** @type {{ h: number, s: number }} */ { h, s }) => {
  hsv.value = { ...hsv.value, h, s }
  applyHsv()
}

const setBrightness = (/** @type {number} */ value) => {
  hsv.value.v = value * 100
  applyHsv()
}

const setAlpha = (/** @type {number} */ value) => {
  alpha.value = value
  emitCurrent()
}

const setChannel = (/** @type {keyof Rgba} */ key, /** @type {number} */ value) => {
  if (key === 'a') {
    setAlpha(value / 255)
    return
  }
  rgb.value[key] = value
  hsv.value = rgbToHsv(rgb.value)
  emitCurrent()
}

const selectColor = (/** @type {string} */ color) => {
  syncFrom(color)
  emitColor(color)
}

// On Enter, change or blur: a valid color is used, anything else goes back to the current color
const commitHex = () => {
  const text = hexInput.value.trim()
  if (text.toLowerCase() === TRANSPARENT) {
    if (currentValue() !== TRANSPARENT) selectColor(TRANSPARENT)
    else hexInput.value = TRANSPARENT
    return
  }
  const rgba = parseHex(text)
  if (!rgba) {
    hexInput.value = displayText(currentValue())
    return
  }
  const hex = toHex(rgba)
  if (isSameColor(hex, currentValue())) {
    hexInput.value = displayText(currentValue())
    return
  }
  selectColor(hex)
}

const {
  isOpen,
  placedAbove,
  style: dropdownStyle,
  open,
  close,
} = usePopover({
  anchorRef: pickerRef,
  popoverRef: dropdownRef,
  contentRef: bodyRef,
  focusTarget: () => triggerRef.value,
})

const toggleDropdown = async () => {
  if (isOpen.value) {
    close()
    return
  }
  await open()
  // Tab moves on through the picker, although it is at the end of the page
  dropdownRef.value?.focus({ preventScroll: true })
}
</script>

<template>
  <div ref="pickerRef" class="color-picker-container">
    <button
      ref="triggerRef"
      type="button"
      class="color-picker-wrapper"
      :class="{ 'is-transparent': model === TRANSPARENT }"
      :style="{ '--selected-color': model ?? undefined }"
      :aria-label="ariaLabel ?? String($attrs.title || 'Choose color')"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="toggleDropdown"
    ></button>

    <Teleport to="body">
      <Transition name="fade-scale">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="picker-dropdown"
          :class="{ 'is-above': placedAbove }"
          :style="dropdownStyle"
          role="dialog"
          aria-label="Color picker"
          tabindex="-1"
        >
          <div ref="bodyRef" class="picker-body">
            <div class="color-circle-container">
              <ColorWheel
                :hue="hsv.h"
                :saturation="hsv.s"
                :value="hsv.v"
                :color="cssRgb(rgb)"
                @change="setHueSaturation"
              />
            </div>

            <div class="slider-container">
              <ColorSlider
                :model-value="hsv.v / 100"
                :background="brightnessGradient"
                aria-label="Brightness"
                @update:model-value="setBrightness"
              />
            </div>

            <div class="slider-container mt-2">
              <ColorSlider
                :model-value="alpha"
                :background="alphaGradient"
                checkered
                aria-label="Opacity"
                @update:model-value="setAlpha"
              />
            </div>

            <div class="inputs-grid">
              <div class="input-group">
                <label :for="hexId">HEX</label>
                <input
                  :id="hexId"
                  v-model="hexInput"
                  type="text"
                  data-own-undo
                  @change="commitHex"
                  @blur="commitHex"
                  @keydown.enter="commitHex"
                />
              </div>
              <div class="rgb-inputs">
                <div v-for="channel in CHANNELS" :key="channel.key" class="input-col">
                  <label>{{ channel.label }}</label>
                  <NumberStepper
                    class="channel-stepper"
                    :aria-label="channel.label"
                    :model-value="channel.key === 'a' ? alphaByte : rgb[channel.key]"
                    :min="0"
                    :max="255"
                    :default-val="channel.key === 'a' ? 255 : 0"
                    @update:model-value="setChannel(channel.key, $event)"
                  />
                </div>
              </div>
            </div>

            <div class="swatches-section">
              <div class="dropdown-header">Presets</div>
              <div class="swatches-grid">
                <button
                  type="button"
                  class="swatch is-transparent-swatch"
                  :class="{ 'is-active': model === TRANSPARENT }"
                  title="Transparent"
                  aria-label="Transparent"
                  @click="selectColor(TRANSPARENT)"
                ></button>
                <button
                  v-for="color in SWATCHES"
                  :key="color"
                  type="button"
                  class="swatch"
                  :style="{ backgroundColor: color }"
                  :class="{ 'is-active': isSameColor(model, color) }"
                  :title="color"
                  :aria-label="color"
                  @click="selectColor(color)"
                ></button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.color-picker-container {
  display: inline-block;
}

.color-picker-wrapper.is-transparent,
.swatch.is-transparent-swatch {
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
  background-color: white !important;
}

.color-picker-wrapper {
  display: block;
  padding: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--selected-color);
  border: 2px solid var(--input-border);
  cursor: pointer;
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.2),
    0 1px 3px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    border-color 0.2s;
  flex-shrink: 0;
}

.color-picker-wrapper:hover {
  transform: scale(1.1);
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.2),
    0 4px 8px rgba(0, 0, 0, 0.2);
  border-color: var(--primary);
}

.color-picker-container:focus-within .color-picker-wrapper {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-transparent);
}

.picker-dropdown {
  position: fixed;
  width: 280px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  z-index: 99999;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.picker-dropdown:focus {
  outline: none;
}

/* Scrolls inside the dropdown, so the arrow outside it is not clipped */
.picker-body {
  padding: 1rem;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.picker-dropdown::before {
  content: '';
  position: absolute;
  top: -6px;
  left: var(--arrow-x);
  transform: translateX(-50%) rotate(45deg);
  width: 10px;
  height: 10px;
  background: var(--card-bg);
  border-left: 1px solid var(--card-border);
  border-top: 1px solid var(--card-border);
}

.picker-dropdown.is-above::before {
  top: auto;
  bottom: -6px;
  border-left: none;
  border-top: none;
  border-right: 1px solid var(--card-border);
  border-bottom: 1px solid var(--card-border);
}

.color-circle-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 0.5rem;
}

.slider-container {
  padding: 0 4px;
}
.mt-2 {
  margin-top: 0.5rem;
}

.inputs-grid {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rgb-inputs {
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
  width: 100%;
}

.input-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  gap: 0.2rem;
}

.input-col label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
}

.channel-stepper {
  width: 100%;
}

.input-group {
  display: flex;
  align-items: center;
  background: var(--input-bg);
  border: 1px solid var(--input-border);
  border-radius: 6px;
  overflow: hidden;
  flex: 1;
}

.input-group:focus-within {
  border-color: var(--primary);
}

.input-group label {
  padding: 0 0.5rem;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  border-right: 1px solid var(--input-border);
  background: rgba(0, 0, 0, 0.2);
}

.input-group input {
  width: 100%;
  min-width: 0;
  padding: 0.4rem;
  background: transparent;
  border: none;
  color: var(--text-main);
  font-size: 0.85rem;
  text-align: center;
  font-family: monospace;
}

.input-group input:focus {
  outline: none;
}

.dropdown-header {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}

.swatches-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.swatch {
  display: block;
  padding: 0;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.1s,
    border-color 0.1s;
}

.swatch:hover {
  transform: scale(1.1);
  border-color: rgba(255, 255, 255, 0.5);
}

.swatch.is-active {
  border: 2px solid var(--primary);
  transform: scale(1.1);
}

.swatch:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 1px;
}

/* Animations */
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: top center;
}
.picker-dropdown.is-above.fade-scale-enter-active,
.picker-dropdown.is-above.fade-scale-leave-active {
  transform-origin: bottom center;
}
.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
