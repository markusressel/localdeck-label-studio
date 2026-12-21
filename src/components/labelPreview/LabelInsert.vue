<script setup>
/** @import { Label } from '../../types.js' */
/** @import { ResolvedStyle } from '../../utils/labelStyle.js' */
/** @import { LabelPart } from './useOffsetDrag.js' */
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { isEmoji, emojify } from '../../utils/emojiUtils.js'
import { isColorTransparent } from '../../utils/colorUtils.js'
import { useCtrlKey } from '../../composables/useCtrlKey.js'
import { useOffsetDrag } from './useOffsetDrag.js'

const { label, resolvedStyle, scale } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The style of the label with the default styles filled in, see utils/labelStyle.js
  resolvedStyle: {
    type: /** @type {import('vue').PropType<ResolvedStyle>} */ (Object),
    required: true,
  },
  scale: { type: Number, required: true },
})

// moveContent(changes): the new offsets of the text or the icon
const emit = defineEmits(['moveContent'])

// A transparent text or icon leaves the label unprinted there: it is drawn white,
// which the printer leaves out and which the multiply blend of the preview turns
// into a window onto the insert and the light below.
const CUT_OUT_COLOR = '#ffffff'
const shownColor = (/** @type {string} */ color) =>
  isColorTransparent(color) ? CUT_OUT_COLOR : color

const translate = (/** @type {number | undefined} */ x, /** @type {number | undefined} */ y) =>
  `translate(${x || 0}px, ${y || 0}px)`
const flip = computed(
  () => `scaleX(${label.iconFlipH ? -1 : 1}) scaleY(${label.iconFlipV ? -1 : 1})`,
)

const contentStyle = computed(() => ({
  backgroundColor: resolvedStyle.backgroundColor,
  filter: `contrast(${label.contrast ?? 100}%) saturate(${label.saturation ?? 100}%)`,
}))
const iconStyle = computed(() => ({
  fontSize: resolvedStyle.iconSize + 'px',
  color: shownColor(resolvedStyle.iconColor),
  transform: `${translate(label.iconOffsetX, label.iconOffsetY)} ${flip.value}`,
}))
const textStyle = computed(() => ({
  fontSize: resolvedStyle.textSize + 'px',
  color: shownColor(resolvedStyle.textColor),
  transform: translate(label.textOffsetX, label.textOffsetY),
}))

// Only emoji short codes are replaced; other text between colons stays as typed
const shownText = computed(() => emojify(label.text ?? ''))

const isCtrlPressed = useCtrlKey()
const { draggedPart, snappedX, snappedY, startDrag } = useOffsetDrag({
  label: () => label,
  scale: () => scale,
  onMove: (changes) => emit('moveContent', changes),
})
const dragClasses = (/** @type {LabelPart} */ part) => {
  const isDragged = draggedPart.value === part
  return {
    'is-draggable': isCtrlPressed.value,
    'is-dragging': isDragged,
    'snapped-x': isDragged && snappedX.value,
    'snapped-y': isDragged && snappedY.value,
  }
}
</script>

<template>
  <div class="label-insert">
    <!-- Moving the text and the icon with Ctrl + drag has no counterpart on the keyboard yet -->
    <!-- eslint-disable vuejs-accessibility/no-static-element-interactions -->
    <div class="label-content" :style="contentStyle">
      <div v-if="label.image" class="label-image-container">
        <img
          :src="label.image"
          alt="Custom icon"
          class="custom-image"
          :style="{ transform: flip }"
        />
      </div>
      <div
        v-else-if="label.icon"
        :key="label.icon"
        class="label-icon-container draggable-content"
        :class="dragClasses('icon')"
        :style="iconStyle"
        @mousedown="startDrag($event, 'icon')"
      >
        <span v-if="isEmoji(label.icon)" :class="{ 'force-flat-icon': resolvedStyle.iconFlatten }">
          {{ emojify(label.icon) }}
        </span>
        <Icon v-else :class="{ 'force-flat-icon': resolvedStyle.iconFlatten }" :icon="label.icon" />
      </div>
      <div
        v-if="label.text"
        class="label-text draggable-content"
        :class="dragClasses('text')"
        :style="textStyle"
        @mousedown="startDrag($event, 'text')"
        v-text="shownText"
      ></div>
    </div>
    <!-- eslint-enable vuejs-accessibility/no-static-element-interactions -->
  </div>
</template>

<style scoped>
.label-insert {
  position: relative;
  width: var(--label-width);
  height: var(--label-height);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 2px;
}

/*
 * Film only: a darker rim right inside the cover's lip, where the walls of the
 * keycap base attach and block part of the light. Paper hides it.
 */
.keycap-outer.material-transparent:not(.is-print-mode) .label-insert::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 2px;
  box-shadow:
    0 0 0.6mm 0.25mm rgba(0, 0, 0, 0.3) inset,
    0 0 1.4mm 0.4mm rgba(0, 0, 0, 0.15) inset;
  pointer-events: none;
}

/*
 * Film only: the shadow of the switch stem mount, a round post slightly above
 * the middle. It blocks about as much light as the rim.
 */
.keycap-outer.material-transparent:not(.is-print-mode) .label-insert::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(
    circle at 50% calc(50% - 0.8mm),
    rgba(0, 0, 0, 0.3) 1.2mm,
    rgba(0, 0, 0, 0.15) 2.2mm,
    transparent 3.2mm
  );
  pointer-events: none;
}

/*
 * The rim and stem only block LED light. In the dark room that is all the
 * light there is; in daylight the room light dominates, so they only take away
 * the LED's share.
 */
.keycap-outer.material-transparent .label-insert::before,
.keycap-outer.material-transparent .label-insert::after {
  opacity: calc(var(--led-level) * 0.35);
}
.keycap-outer.material-transparent.is-dark-room .label-insert::before,
.keycap-outer.material-transparent.is-dark-room .label-insert::after {
  opacity: 1;
}

.label-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 1mm;
  box-sizing: border-box;
  mix-blend-mode: multiply;
  /* The text and icon blend inside the label, the label as a whole with the insert */
  isolation: isolate;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

.label-icon-container,
.label-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  min-height: 0;
}

.custom-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.draggable-content {
  position: relative;
}
.draggable-content.is-dragging {
  outline: 1px dashed var(--primary);
  outline-offset: 2px;
  background: color-mix(in srgb, var(--primary) 10%, transparent);
  border-radius: 0;
}

.draggable-content.snapped-y::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: calc(var(--label-width) * 1.5);
  height: 1px;
  border-top: 1px dashed var(--primary);
  pointer-events: none;
  z-index: 10;
}
.draggable-content.snapped-x::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  height: calc(var(--label-height) * 1.5);
  width: 1px;
  border-left: 1px dashed var(--primary);
  pointer-events: none;
  z-index: 10;
}

.draggable-content.is-draggable {
  cursor: grab;
}
.draggable-content.is-draggable:active {
  cursor: grabbing;
}
.label-text {
  text-align: center;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  overflow: hidden;
  width: 100%;
  line-height: 1.15;
}

.keycap-outer.is-print-mode .label-insert {
  border-radius: 0 !important;
}

.keycap-outer.is-print-mode .label-content {
  mix-blend-mode: normal !important;
}
</style>
