<template>
  <div class="label-editor">
    
    <div class="style-group">
      <div class="style-group-header split-header">
        <div class="header-title">
          <Icon icon="mdi:star-outline" class="header-icon" />
          <span>Icon / Image</span>
        </div>
        <button v-if="hasIconPositioning" type="button" class="reset-pos-btn" @click="resetIconPositioning" title="Reset icon position">
          <Icon icon="mdi:restore" /> Reset Pos
        </button>
      </div>
      <div class="control-group">
        <div class="icon-row">
          <div class="large-icon-preview" :style="{ color: isColorTransparent(effectiveIconColor) ? '#fff' : effectiveIconColor }">
            <template v-if="label.icon">
              <span v-if="isEmoji(label.icon)" class="emoji-large" :class="{ 'force-flat-icon': shouldForceFlatColor }">{{ emojify(label.icon) }}</span>
              <Icon :icon="label.icon" v-else class="svg-large" :class="{ 'force-flat-icon': shouldForceFlatColor }" />
            </template>
            <div v-else class="placeholder-icon">
              <Icon icon="mdi:image-outline" />
            </div>
          </div>
          
          <div class="icon-overrides" v-if="useCustomIcon">
            <div class="icon-override-controls">
              <NumberStepper :modelValue="label.iconSize" @update:modelValue="update({ iconSize: $event })" :min="10" :max="64" :defaultVal="globalIconSize" title="Icon Size" aria-label="Icon Size" />
              <ColorPicker :modelValue="label.iconColor" @update:modelValue="update({ iconColor: $event })" class="icon-color-picker" title="Icon Color" />
              <button type="button" @click="useCustomIcon = false" class="icon-btn danger-text dashed-btn close-overrides-btn" title="Reset Overrides" aria-label="Reset Overrides">
                 <Icon icon="mdi:close" />
              </button>
            </div>
            <div class="switch-row">
              <span class="switch-label">Flatten to solid silhouette</span>
              <CustomSwitch :modelValue="label.iconFlatten" @update:modelValue="update({ iconFlatten: $event })" title="Forces complex/multi-colored icons into a flat shape" />
            </div>
            <div class="switch-row">
              <span class="switch-label">Flip Horizontal</span>
              <CustomSwitch :modelValue="label.iconFlipH" @update:modelValue="update({ iconFlipH: $event })" />
            </div>
            <div class="switch-row">
              <span class="switch-label">Flip Vertical</span>
              <CustomSwitch :modelValue="label.iconFlipV" @update:modelValue="update({ iconFlipV: $event })" />
            </div>
          </div>
          
          <button v-else type="button" class="icon-overrides-enable" @click="useCustomIcon = true">
            <Icon icon="mdi:pencil-outline" />
            Override Size/Color
          </button>
        </div>

        <IconPicker :modelValue="label.icon" @update:modelValue="update({ icon: $event })" />
        
        <div class="file-upload-wrapper mt-2">
          <input type="file" accept="image/*" @change="handleFileUpload" id="image-upload" class="file-input" />
          <label for="image-upload" class="file-label">
            <Icon icon="mdi:upload" /> Or upload custom image
          </label>
        </div>
        <div v-if="label.image" class="mt-2 image-loaded">
          Custom image loaded. <a href="#" @click.prevent="clearImage" class="danger-text">Remove</a>
        </div>
      </div>
    </div>

    <div class="style-group bordered-top">
      <div class="style-group-header split-header">
        <div class="header-title">
          <Icon icon="mdi:format-text" class="header-icon" />
          <span>Label Text</span>
        </div>
        <button v-if="hasTextPositioning" type="button" class="reset-pos-btn" @click="resetTextPositioning" title="Reset text position">
          <Icon icon="mdi:restore" /> Reset Pos
        </button>
      </div>
      <div class="control-group">
        <CustomInput :modelValue="label.text" @update:modelValue="update({ text: $event })" multiline aria-label="Label Text" placeholder="Press Enter for new lines..." rows="2" />
      </div>
      
      <div class="control-row">
        <CustomCheckbox v-model="useCustomText" class="override-checkbox">Override Global Text Style</CustomCheckbox>
      </div>

      <Transition name="slide-down">
        <div class="control-row mt-2" v-if="useCustomText">
          <div class="control-group half">
            <label>Text Size (px)</label>
            <NumberStepper aria-label="Text Size (px)" :modelValue="label.textSize" @update:modelValue="update({ textSize: $event })" :min="6" :max="32" :step="1" :defaultVal="globalTextSize" />
          </div>
          <div class="control-group half">
            <label>Text Color</label>
            <ColorPicker :modelValue="label.textColor" @update:modelValue="update({ textColor: $event })" />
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
        <CustomCheckbox v-model="useCustomBg" class="override-checkbox">Override Global Background</CustomCheckbox>
      </div>
      <Transition name="slide-down">
        <div class="control-row mt-2" v-if="useCustomBg">
          <div class="control-group">
            <label>Background Color</label>
            <ColorPicker :modelValue="label.backgroundColor" @update:modelValue="update({ backgroundColor: $event })" />
          </div>
          <div class="control-group half">
            <label>Quick Presets</label>
            <div class="presets">
               <button type="button" @click="setBlackLabel" class="icon-btn preset-btn">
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
            <button type="button" v-if="useCustomLight" @click="resetLight" class="icon-btn danger-text dashed-btn reset-light-btn" title="Reset to default LED" aria-label="Reset to default LED">
              <Icon icon="mdi:restore" />
            </button>
          </div>
          
          <Transition name="slide-down">
            <div v-if="useCustomLight">
              <div class="control-row mt-2">
                <div class="control-group half">
                  <label>Brightness</label>
                  <CustomSlider :modelValue="label.lightBrightness" @update:modelValue="update({ lightBrightness: $event })" :min="0" :max="100" showValue />
                </div>
                <div class="control-group half">
                  <label>Color</label>
                  <ColorPicker :modelValue="label.lightColor" @update:modelValue="update({ lightColor: $event })" />
                </div>
              </div>
              <div class="control-row mt-2">
                <div class="control-group half">
                  <label>Effect</label>
                  <CustomSelect 
                    :modelValue="label.lightEffect" @update:modelValue="update({ lightEffect: $event })" 
                    :options="[
                      { value: null, label: 'Global Default' },
                      { value: 'static', label: 'Static' },
                      { value: 'breathing', label: 'Breathing' },
                      { value: 'rainbow', label: 'Rainbow' }
                    ]"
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
          <CustomSlider v-model="contrastProxy" :min="0" :max="200" showValue />
        </div>
        <div class="control-group half">
          <label>Saturation (%)</label>
          <CustomSlider v-model="saturationProxy" :min="0" :max="200" showValue />
        </div>
      </div>
    </div>

  </div>
</template>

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
import { useStore } from '../composables/useStore'
import { isColorTransparent } from '../utils/colorUtils.js'
import { resolveLabelStyle } from '../utils/labelStyle.js'


// The store's label object; all edits go through the store's updateLabel()
const props = defineProps({
  label: {
    type: Object,
    required: true
  }
})
const { 
  globalIconColor, 
  globalIconSize, 
  globalTextSize, 
  globalTextColor, 
  globalBackgroundColor,
  globalStyle,
  updateLabel
} = useStore()

const update = (patch) => updateLabel(props.label.id, patch)

const style = computed(() => resolveLabelStyle(props.label, globalStyle.value))
const effectiveIconColor = computed(() => style.value.iconColor)
const shouldForceFlatColor = computed(() => style.value.iconFlatten)

const contrastProxy = computed({
  get: () => props.label.contrast ?? 100,
  set: (val) => {
    update({ contrast: val === 100 ? null : val })
  }
})

const saturationProxy = computed({
  get: () => props.label.saturation ?? 100,
  set: (val) => {
    update({ saturation: val === 100 ? null : val })
  }
})

const useCustomText = computed({
  get: () => props.label.textSize !== null && props.label.textSize !== undefined,
  set: (val) => {
    update(val
      ? { textSize: globalTextSize.value, textColor: globalTextColor.value }
      : { textSize: null, textColor: null })
  }
})

// Flatten and the flips live in the same override block, so they count as part of it:
// the block stays visible while one of them is on, and × resets them too
const useCustomIcon = computed({
  get: () => (props.label.iconSize !== null && props.label.iconSize !== undefined)
    || !!props.label.iconFlatten || !!props.label.iconFlipH || !!props.label.iconFlipV,
  set: (val) => {
    update(val
      ? { iconSize: globalIconSize.value, iconColor: globalIconColor.value }
      : { iconSize: null, iconColor: null, iconFlatten: null, iconFlipH: false, iconFlipV: false })
  }
})

const hasIconPositioning = computed(() => {
  const l = props.label
  return (l.iconOffsetX && l.iconOffsetX !== 0) || (l.iconOffsetY && l.iconOffsetY !== 0)
})

const hasTextPositioning = computed(() => {
  const l = props.label
  return (l.textOffsetX && l.textOffsetX !== 0) || (l.textOffsetY && l.textOffsetY !== 0)
})

const resetIconPositioning = () => update({ iconOffsetX: 0, iconOffsetY: 0 })

const resetTextPositioning = () => update({ textOffsetX: 0, textOffsetY: 0 })

const useCustomBg = computed({
  get: () => props.label.backgroundColor !== null && props.label.backgroundColor !== undefined,
  set: (val) => {
    update({ backgroundColor: val ? (globalBackgroundColor.value || '#000000') : null })
  }
})

const setBlackLabel = () => update({
  backgroundColor: '#000000',
  iconColor: '#ffffff',
  iconSize: props.label.iconSize ?? globalIconSize.value,
  textColor: '#ffffff',
  textSize: props.label.textSize ?? globalTextSize.value
})

const cachedLightColor = ref('#10b981')
const cachedLightBrightness = ref(80)
const cachedLightEffect = ref('static')

const lightEnabled = computed({
  get: () => props.label.lightEnabled !== false,
  set: (val) => update({ lightEnabled: val })
})

const useCustomLight = computed({
  get: () => props.label.lightColor !== null && props.label.lightColor !== undefined,
  set: (val) => {
    if (val) {
      update({
        lightColor: cachedLightColor.value,
        lightBrightness: cachedLightBrightness.value,
        lightEffect: cachedLightEffect.value
      })
    } else {
      // Remember the override so re-enabling restores it
      if (props.label.lightColor !== null) {
        cachedLightColor.value = props.label.lightColor
        cachedLightBrightness.value = props.label.lightBrightness
        cachedLightEffect.value = props.label.lightEffect
      }
      update({ lightColor: null, lightBrightness: null, lightEffect: null })
    }
  }
})

const resetLight = () => update({ lightColor: '#10b981', lightBrightness: 80, lightEffect: 'static' })

// Large pictures are scaled down first, so they don't fill the browser's storage
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  // Reset so choosing the same file again (e.g. after Remove) fires a change event
  event.target.value = ''
  if (file) update({ image: await readImageFile(file) })
}

const clearImage = () => update({ image: null })
</script>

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
  background: rgba(0,0,0,0.15);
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
  background: rgba(255,255,255,0.02);
  box-shadow: none;
  transition: all 0.2s;
}
.icon-overrides-enable svg {
  font-size: 1.25rem;
}
.icon-overrides-enable:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: rgba(16, 185, 129, 0.05);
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
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.3s ease; overflow: hidden; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; margin-top: 0; }
.slide-down-enter-to, .slide-down-leave-from { opacity: 1; max-height: 200px; }
.large-icon-preview {
  width: 80px;
  height: 80px;
  background: rgba(0,0,0,0.15);
  border: 1px dashed var(--card-border);
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}
.emoji-large, .svg-large {
  font-size: 3.5rem;
  filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
}
/* A flattened icon is drawn by the filter of .force-flat-icon (style.css): don't replace it */
.emoji-large.force-flat-icon, .svg-large.force-flat-icon {
  filter: drop-shadow(9999px 0 0 currentColor);
}
.placeholder-icon {
  font-size: 2.5rem;
  color: var(--text-muted);
  opacity: 0.5;
}
</style>
