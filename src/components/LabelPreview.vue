<script setup>
/** @import { Label, LabelStyle, LightPreview } from '../types.js' */
import { computed } from 'vue'
import { resolveLabelStyle } from '../utils/labelStyle.js'
import { capSizeStyle } from '../utils/capSize.js'
import KeycapLayers from './labelPreview/KeycapLayers.vue'
import LabelInsert from './labelPreview/LabelInsert.vue'

const { label, width, height, scale, material, globals, light, printMode, darkRoom } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  scale: { type: Number, default: 1 },
  material: { type: String, default: 'transparent' },
  // The default styles, for what the label doesn't set itself: globalStyle of the store
  globals: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
  // How the LED light is drawn: the 2D Render Settings. Print mode shows no light
  light: {
    type: /** @type {import('vue').PropType<LightPreview>} */ (Object),
    default: () => ({ intensity: 1, translucency: 1, falloff: 0 }),
  },
  printMode: { type: Boolean, default: false },
  darkRoom: { type: Boolean, default: false },
})

// moveContent(labelId, changes): the text or the icon was moved with Ctrl + drag; fits updateLabel of the store
const emit = defineEmits(['moveContent'])

const resolvedStyle = computed(() => resolveLabelStyle(label, globals))
const isDark = computed(() => darkRoom && !printMode)

const wrapperClasses = computed(() => [
  'effect-' + resolvedStyle.value.lightEffect,
  { 'room-dark': isDark.value },
])
const wrapperStyle = computed(() => {
  if (printMode) return { width: width + 'mm', height: height + 'mm' }
  const { lightEffect, lightColor, lightBrightness } = resolvedStyle.value
  return {
    ...capSizeStyle(width, height, scale),
    // Set on the wrapper so the LED spill outside the cap can use them too
    '--led-color': lightEffect === 'rainbow' ? 'hsl(var(--led-hue) 100% 55%)' : lightColor,
    '--led-brightness': lightBrightness / 100,
    '--p2d-intensity': light.intensity,
    '--p2d-translucency': light.translucency,
    '--p2d-falloff': light.falloff,
    '--scale': scale,
  }
})

const keycapClasses = computed(() => [
  'material-' + material,
  { 'is-print-mode': printMode, 'is-dark-room': isDark.value },
])
const keycapStyle = computed(() => ({
  '--label-width': width + 'mm',
  '--label-height': height + 'mm',
  transform: `scale(${scale})`,
  'transform-origin': 'top left',
}))
</script>

<template>
  <div class="scale-wrapper" :style="wrapperStyle" :class="wrapperClasses">
    <!-- LED light escaping below the cap onto the case -->
    <div v-if="!printMode" class="led-spill"></div>
    <div class="keycap-outer" :style="keycapStyle" :class="keycapClasses">
      <KeycapLayers v-if="!printMode" />
      <LabelInsert
        :label="label"
        :resolved-style="resolvedStyle"
        :scale="scale"
        @move-content="emit('moveContent', label.id, $event)"
      />
    </div>
  </div>
</template>

<style scoped>
/* Animated by the breathing and rainbow effects; every LED layer reads them */
@property --led-breath {
  syntax: '<number>';
  inherits: true;
  initial-value: 1;
}
@property --led-hue {
  syntax: '<angle>';
  inherits: true;
  initial-value: 0deg;
}

.scale-wrapper {
  position: relative;
  /* Current LED output: 0-1 at intensity 1 */
  --led-level: calc(var(--led-brightness, 0) * var(--led-breath) * var(--p2d-intensity, 1));
}

/*
 * Model of the real keycap: a clear cover over a white frosted insert, with the
 * printed label between them. The LED sits below the bottom edge, so the clear
 * walls glow strongly, brightest at the bottom, while the insert and label
 * stay white and only pick up a tint, mainly in the lower part.
 */
.led-spill {
  position: absolute;
  inset: 20% 8% -12% 8%;
  border-radius: 30%;
  background: var(--led-color);
  opacity: calc(var(--led-level) * 0.35);
  filter: blur(calc(var(--scale, 1) * 6px));
  pointer-events: none;
}
.room-dark .led-spill {
  opacity: calc(var(--led-level) * 0.7);
}

.keycap-outer {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--label-width) + 4mm);
  height: calc(var(--label-height) + 4mm);
  padding: 2mm;
  /* Clear plastic walls, lit by the room */
  background-color: #d8dadd;
  border-radius: 6px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  box-shadow:
    0 6px 12px rgba(0, 0, 0, 0.4),
    0 2px 4px rgba(0, 0, 0, 0.2);
  /* Not its size: the label would trail behind its key while the deck or the zoom changes */
  transition:
    background-color 0.3s ease,
    box-shadow 0.3s ease;
}

/* Dark room: the walls only show LED light */
.keycap-outer.is-dark-room {
  background-color: #08080a;
  box-shadow:
    0 4px 15px rgba(0, 0, 0, 0.9),
    0 2px 4px rgba(0, 0, 0, 0.8);
}

/* Print Mode overrides - used both in CSS @media print AND on-screen previewMode */
.keycap-outer.is-print-mode {
  padding: 0 !important;
  width: var(--label-width) !important;
  height: var(--label-height) !important;
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  border-radius: 0 !important;
  transform: none !important; /* Printing doesn't use scale */
}

/* RGB Light Effects: they animate --led-breath and --led-hue, which every LED layer reads */
@keyframes led-breathing {
  0%,
  100% {
    --led-breath: 0.2;
  }
  50% {
    --led-breath: 1;
  }
}
@keyframes led-rainbow {
  0% {
    --led-hue: 0deg;
  }
  100% {
    --led-hue: 360deg;
  }
}

.scale-wrapper.effect-breathing {
  animation: led-breathing 3s infinite ease-in-out;
}
.scale-wrapper.effect-rainbow {
  animation: led-rainbow 3s infinite linear;
}
</style>
