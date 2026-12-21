<script setup>
import { Icon } from '@iconify/vue'
import { computed, ref } from 'vue'
import ColorPicker from './ColorPicker.vue'
import CustomCheckbox from './CustomCheckbox.vue'
import CustomSwitch from './CustomSwitch.vue'
import CustomSelect from './CustomSelect.vue'
import IconPicker from './IconPicker.vue'
import NumberStepper from './NumberStepper.vue'
import CustomInput from './CustomInput.vue'
import CustomSlider from './CustomSlider.vue'
import { isEmoji, emojify } from '../utils/emojiUtils.js'
import { readImageFile } from '../utils/imageResize.js'
import { LIGHT_EFFECT_OPTIONS } from '../utils/lightEffects.js'
import { useStore } from '../composables/useStore.js'
import { isColorTransparent } from '../utils/colorUtils.js'
import { resolveLabelStyle } from '../utils/labelStyle.js'

// The store's label object; all edits go through the store's updateLabel()
const { label } = defineProps({
  label: {
    type: Object,
    required: true,
  },
})
const {
  globalIconColor,
  globalIconSize,
  globalTextSize,
  globalTextColor,
  globalBackgroundColor,
  globalStyle,
  updateLabel,
} = useStore()

const EFFECT_OPTIONS = [{ value: null, label: 'Global Default' }, ...LIGHT_EFFECT_OPTIONS]

const update = (patch) => updateLabel(label.id, patch)

const style = computed(() => resolveLabelStyle(label, globalStyle.value))
const effectiveIconColor = computed(() => style.value.iconColor)
const shouldForceFlatColor = computed(() => style.value.iconFlatten)

const contrastProxy = computed({
  get: () => label.contrast ?? 100,
  set: (val) => {
    update({ contrast: val === 100 ? null : val })
  },
})

const saturationProxy = computed({
  get: () => label.saturation ?? 100,
  set: (val) => {
    update({ saturation: val === 100 ? null : val })
  },
})

const useCustomText = computed({
  get: () => label.textSize !== null && label.textSize !== undefined,
  set: (val) => {
    update(
      val
        ? { textSize: globalTextSize.value, textColor: globalTextColor.value }
        : { textSize: null, textColor: null },
    )
  },
})

// Flatten and the flips live in the same override block, so they count as part of it:
// the block stays visible while one of them is on, and × resets them too
const useCustomIcon = computed({
  get: () =>
    (label.iconSize !== null && label.iconSize !== undefined) ||
    !!label.iconFlatten ||
    !!label.iconFlipH ||
    !!label.iconFlipV,
  set: (val) => {
    update(
      val
        ? { iconSize: globalIconSize.value, iconColor: globalIconColor.value }
        : {
            iconSize: null,
            iconColor: null,
            iconFlatten: null,
            iconFlipH: false,
            iconFlipV: false,
          },
    )
  },
})

const hasIconPositioning = computed(() => {
  const l = label
  return (l.iconOffsetX && l.iconOffsetX !== 0) || (l.iconOffsetY && l.iconOffsetY !== 0)
})

const hasTextPositioning = computed(() => {
  const l = label
  return (l.textOffsetX && l.textOffsetX !== 0) || (l.textOffsetY && l.textOffsetY !== 0)
})

const resetIconPositioning = () => update({ iconOffsetX: 0, iconOffsetY: 0 })

const resetTextPositioning = () => update({ textOffsetX: 0, textOffsetY: 0 })

const useCustomBg = computed({
  get: () => label.backgroundColor !== null && label.backgroundColor !== undefined,
  set: (val) => {
    update({ backgroundColor: val ? globalBackgroundColor.value || '#000000' : null })
  },
})

const setBlackLabel = () =>
  update({
    backgroundColor: '#000000',
    iconColor: '#ffffff',
    iconSize: label.iconSize ?? globalIconSize.value,
    textColor: '#ffffff',
    textSize: label.textSize ?? globalTextSize.value,
  })

const cachedLightColor = ref('#10b981')
const cachedLightBrightness = ref(80)
const cachedLightEffect = ref('static')

const lightEnabled = computed({
  get: () => label.lightEnabled !== false,
  set: (val) => update({ lightEnabled: val }),
})

const useCustomLight = computed({
  get: () => label.lightColor !== null && label.lightColor !== undefined,
  set: (val) => {
    if (val) {
      update({
        lightColor: cachedLightColor.value,
        lightBrightness: cachedLightBrightness.value,
        lightEffect: cachedLightEffect.value,
      })
    } else {
      // Remember the override so re-enabling restores it
      if (label.lightColor !== null) {
        cachedLightColor.value = label.lightColor
        cachedLightBrightness.value = label.lightBrightness
        cachedLightEffect.value = label.lightEffect
      }
      update({ lightColor: null, lightBrightness: null, lightEffect: null })
    }
  },
})

const resetLight = () =>
  update({ lightColor: '#10b981', lightBrightness: 80, lightEffect: 'static' })

// Large pictures are scaled down first, so they don't fill the browser's storage
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  // Reset so choosing the same file again (e.g. after Remove) fires a change event
  event.target.value = ''
  if (file) update({ image: await readImageFile(file) })
}

const clearImage = () => update({ image: null })
</script>

<template>
  <div class="label-editor">
    <div class="style-group">
      <div class="style-group-header split-header">
        <div class="header-title">
          <Icon icon="mdi:star-outline" class="header-icon" />
          <span>Icon / Image</span>
        </div>
        <button
          v-if="hasIconPositioning"
          type="button"
          class="reset-pos-btn"
          title="Reset icon position"
          @click="resetIconPositioning"
        >
          <Icon icon="mdi:restore" /> Reset Pos
        </button>
      </div>
      <div class="control-group">
        <div class="icon-row">
          <div
            class="large-icon-preview"
            :style="{ color: isColorTransparent(effectiveIconColor) ? '#fff' : effectiveIconColor }"
          >
            <template v-if="label.icon">
              <span
                v-if="isEmoji(label.icon)"
                class="emoji-large"
                :class="{ 'force-flat-icon': shouldForceFlatColor }"
                >{{ emojify(label.icon) }}</span
              >
              <Icon
                v-else
                :icon="label.icon"
                class="svg-large"
                :class="{ 'force-flat-icon': shouldForceFlatColor }"
              />
            </template>
            <div v-else class="placeholder-icon">
              <Icon icon="mdi:image-outline" />
            </div>
          </div>

          <div v-if="useCustomIcon" class="icon-overrides">
            <div class="icon-override-controls">
              <NumberStepper
                :model-value="label.iconSize"
                :min="10"
                :max="64"
                :default-val="globalIconSize"
                title="Icon Size"
                aria-label="Icon Size"
                @update:model-value="update({ iconSize: $event })"
              />
              <ColorPicker
                :model-value="label.iconColor"
                class="icon-color-picker"
                title="Icon Color"
                @update:model-value="update({ iconColor: $event })"
              />
              <button
                type="button"
                class="icon-btn danger-text dashed-btn close-overrides-btn"
                title="Reset Overrides"
                aria-label="Reset Overrides"
                @click="useCustomIcon = false"
              >
                <Icon icon="mdi:close" />
              </button>
            </div>
            <div class="switch-row">
              <span class="switch-label">Flatten to solid silhouette</span>
              <CustomSwitch
                :model-value="label.iconFlatten"
                title="Forces complex/multi-colored icons into a flat shape"
                @update:model-value="update({ iconFlatten: $event })"
              />
            </div>
            <div class="switch-row">
              <span class="switch-label">Flip Horizontal</span>
              <CustomSwitch
                :model-value="label.iconFlipH"
                @update:model-value="update({ iconFlipH: $event })"
              />
            </div>
            <div class="switch-row">
              <span class="switch-label">Flip Vertical</span>
              <CustomSwitch
                :model-value="label.iconFlipV"
                @update:model-value="update({ iconFlipV: $event })"
              />
            </div>
          </div>

          <button v-else type="button" class="icon-overrides-enable" @click="useCustomIcon = true">
            <Icon icon="mdi:pencil-outline" />
            Override Size/Color
          </button>
        </div>

        <IconPicker :model-value="label.icon" @update:model-value="update({ icon: $event })" />

        <div class="file-upload-wrapper mt-2">
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            class="file-input"
            @change="handleFileUpload"
          />
          <label for="image-upload" class="file-label">
            <Icon icon="mdi:upload" /> Or upload custom image
          </label>
        </div>
        <div v-if="label.image" class="mt-2 image-loaded">
          Custom image loaded.
          <a href="#" class="danger-text" @click.prevent="clearImage">Remove</a>
        </div>
      </div>
    </div>

    <div class="style-group bordered-top">
      <div class="style-group-header split-header">
        <div class="header-title">
          <Icon icon="mdi:format-text" class="header-icon" />
          <span>Label Text</span>
        </div>
        <button
          v-if="hasTextPositioning"
          type="button"
          class="reset-pos-btn"
          title="Reset text position"
          @click="resetTextPositioning"
        >
          <Icon icon="mdi:restore" /> Reset Pos
        </button>
      </div>
      <div class="control-group">
        <CustomInput
          :model-value="label.text"
          multiline
          aria-label="Label Text"
          placeholder="Press Enter for new lines..."
          rows="2"
          @update:model-value="update({ text: $event })"
        />
      </div>

      <div class="control-row">
        <CustomCheckbox v-model="useCustomText" class="override-checkbox"
          >Override Global Text Style</CustomCheckbox
        >
      </div>

      <Transition name="slide-down">
        <div v-if="useCustomText" class="control-row mt-2">
          <div class="control-group half">
            <label>Text Size (px)</label>
            <NumberStepper
              aria-label="Text Size (px)"
              :model-value="label.textSize"
              :min="6"
              :max="32"
              :step="1"
              :default-val="globalTextSize"
              @update:model-value="update({ textSize: $event })"
            />
          </div>
          <div class="control-group half">
            <label>Text Color</label>
            <ColorPicker
              :model-value="label.textColor"
              @update:model-value="update({ textColor: $event })"
            />
          </div>
        </div>
      </Transition>
    </div>

    <div class="style-group bordered-top">
      <div class="style-group-header">
        <Icon icon="mdi:palette-outline" class="header-icon" />
        <span>Background</span>
      </div>
      <div class="control-row">
        <CustomCheckbox v-model="useCustomBg" class="override-checkbox"
          >Override Global Background</CustomCheckbox
        >
      </div>
      <Transition name="slide-down">
        <div v-if="useCustomBg" class="control-row mt-2">
          <div class="control-group">
            <label>Background Color</label>
            <ColorPicker
              :model-value="label.backgroundColor"
              @update:model-value="update({ backgroundColor: $event })"
            />
          </div>
          <div class="control-group half">
            <label>Quick Presets</label>
            <div class="presets">
              <button type="button" class="icon-btn preset-btn" @click="setBlackLabel">
                Invert (Black)
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <div class="style-group bordered-top">
      <div class="style-group-header split-header">
        <div class="header-title">
          <Icon icon="mdi:lightbulb-outline" class="header-icon" />
          <span>LED Backlight</span>
        </div>
        <CustomSwitch v-model="lightEnabled" title="Enable/Disable LED for this key" />
      </div>
      <div class="control-group" :class="{ 'is-off': !lightEnabled }">
        <div class="light-override">
          <div class="light-override-header">
            <CustomCheckbox v-model="useCustomLight">Custom Override LED</CustomCheckbox>
            <button
              v-if="useCustomLight"
              type="button"
              class="icon-btn danger-text dashed-btn reset-light-btn"
              title="Reset to default LED"
              aria-label="Reset to default LED"
              @click="resetLight"
            >
              <Icon icon="mdi:restore" />
            </button>
          </div>

          <Transition name="slide-down">
            <div v-if="useCustomLight">
              <div class="control-row mt-2">
                <div class="control-group half">
                  <label>Brightness</label>
                  <CustomSlider
                    :model-value="label.lightBrightness"
                    :min="0"
                    :max="100"
                    show-value
                    @update:model-value="update({ lightBrightness: $event })"
                  />
                </div>
                <div class="control-group half">
                  <label>Color</label>
                  <ColorPicker
                    :model-value="label.lightColor"
                    @update:model-value="update({ lightColor: $event })"
                  />
                </div>
              </div>
              <div class="control-row mt-2">
                <div class="control-group half">
                  <label>Effect</label>
                  <CustomSelect
                    :model-value="label.lightEffect"
                    :options="EFFECT_OPTIONS"
                    @update:model-value="update({ lightEffect: $event })"
                  />
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <div class="style-group bordered-top">
      <div class="style-group-header">
        <Icon icon="mdi:auto-fix" class="header-icon" />
        <span>Image Adjustments</span>
      </div>
      <div class="control-row">
        <div class="control-group half">
          <label>Contrast (%)</label>
          <CustomSlider v-model="contrastProxy" :min="0" :max="200" show-value />
        </div>
        <div class="control-group half">
          <label>Saturation (%)</label>
          <CustomSlider v-model="saturationProxy" :min="0" :max="200" show-value />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.label-editor {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.split-header {
  justify-content: space-between;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.reset-pos-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: inherit;
  line-height: inherit;
  color: var(--primary);
  background: var(--primary-transparent);
  border-radius: 4px;
  box-shadow: none;
}
.reset-pos-btn:hover {
  background: var(--primary-transparent);
}

.icon-row {
  display: flex;
  gap: 0.75rem;
  align-items: stretch;
  margin-bottom: 0.5rem;
}

.icon-overrides {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  justify-content: center;
}

.icon-override-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.icon-color-picker {
  flex: 1;
  border-radius: 8px;
}

/* The small square buttons that end an override */
.dashed-btn,
.dashed-btn:hover {
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.15);
}
.dashed-btn svg {
  font-size: 1.1rem;
}

.close-overrides-btn {
  align-self: flex-start;
  height: 32px;
}

.reset-light-btn {
  height: 28px;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0.25rem;
}

.switch-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.icon-overrides-enable {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0;
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 400;
  line-height: inherit;
  background: rgba(255, 255, 255, 0.02);
  box-shadow: none;
  transition: all 0.2s;
}
.icon-overrides-enable svg {
  font-size: 1.25rem;
}
.icon-overrides-enable:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: color-mix(in srgb, var(--primary) 5%, transparent);
}

.image-loaded {
  font-size: 0.85rem;
  text-align: center;
  color: var(--text-muted);
}

.override-checkbox {
  margin-bottom: 0.5rem;
  color: var(--text-muted);
}

.presets {
  display: flex;
  gap: 0.5rem;
}

.preset-btn,
.preset-btn:hover {
  flex: 1;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  font-size: 0.75rem;
  background: var(--input-bg);
}

/* LED Backlight switched off */
.is-off {
  opacity: 0.4;
  pointer-events: none;
}

.light-override-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.danger-text:hover {
  color: var(--danger);
}

.file-upload-wrapper {
  position: relative;
  overflow: hidden;
  display: inline-block;
  width: 100%;
}

.file-input {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.file-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed var(--card-border);
  border-radius: 6px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
  box-sizing: border-box;
}

.file-upload-wrapper:hover .file-label,
.file-input:focus-visible + .file-label {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-transparent);
}
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  margin-top: 0;
}
.slide-down-enter-to,
.slide-down-leave-from {
  opacity: 1;
  max-height: 200px;
}
.large-icon-preview {
  width: 80px;
  height: 80px;
  background: rgba(0, 0, 0, 0.15);
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}
.emoji-large,
.svg-large {
  font-size: 3.5rem;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3));
}
/* A flattened icon is drawn by the filter of .force-flat-icon (style.css): don't replace it */
.emoji-large.force-flat-icon,
.svg-large.force-flat-icon {
  filter: drop-shadow(9999px 0 0 currentColor);
}
.placeholder-icon {
  font-size: 2.5rem;
  color: var(--text-muted);
  opacity: 0.5;
}
</style>
