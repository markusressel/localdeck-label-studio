<script setup>
/** @import { Label, LabelStyle, StyleOverrides } from '../../types.js' */
import { computed, shallowRef } from 'vue'
import ColorPicker from '../ColorPicker.vue'
import CustomCheckbox from '../CustomCheckbox.vue'
import CustomSelect from '../CustomSelect.vue'
import CustomSlider from '../CustomSlider.vue'
import CustomSwitch from '../CustomSwitch.vue'
import EditorSection from './EditorSection.vue'
import ResetOverrideButton from './ResetOverrideButton.vue'
import SlideDown from './SlideDown.vue'
import { LIGHT_EFFECT_OPTIONS } from '../../utils/lightEffects.js'

const { label, defaults } = defineProps({
  label: { type: /** @type {import('vue').PropType<Label>} */ (Object), required: true },
  // The project's default style (globalStyle of the store)
  defaults: { type: /** @type {import('vue').PropType<LabelStyle>} */ (Object), required: true },
})

// A patch with the changed fields of the label
const emit = defineEmits(['update'])

const EFFECT_OPTIONS = [{ value: null, label: 'Global Default' }, ...LIGHT_EFFECT_OPTIONS]
const DEFAULT_LIGHT = { lightColor: '#10b981', lightBrightness: 80, lightEffect: 'static' }
const NO_OVERRIDE = { lightColor: null, lightBrightness: null, lightEffect: null }

const isEnabled = computed({
  get: () => label.lightEnabled !== false,
  set: (on) => emit('update', { lightEnabled: on }),
})

// The override as it was when it was switched off, for switching it on again. It is kept as long
// as this component: until another label is selected
/** @type {import('vue').ShallowRef<StyleOverrides>} */
const rememberedLight = shallowRef(DEFAULT_LIGHT)

const isOverridden = computed({
  get: () => label.lightColor !== null && label.lightColor !== undefined,
  set: (on) => {
    if (!on && label.lightColor !== null) {
      const { lightColor, lightBrightness, lightEffect } = label
      rememberedLight.value = { lightColor, lightBrightness, lightEffect }
    }
    emit('update', on ? rememberedLight.value : NO_OVERRIDE)
  },
})
</script>

<template>
  <EditorSection title="LED Backlight" icon="mdi:lightbulb-outline">
    <template #action>
      <CustomSwitch
        v-model="isEnabled"
        aria-label="LED Backlight"
        title="Enable/Disable LED for this key"
      />
    </template>

    <div class="control-group" :class="{ 'is-off': !isEnabled }">
      <div class="light-override">
        <div class="light-override-header">
          <CustomCheckbox v-model="isOverridden">Custom Override LED</CustomCheckbox>
          <ResetOverrideButton
            v-if="isOverridden"
            class="reset-light-btn"
            title="Reset to default LED"
            icon="mdi:restore"
            @click="emit('update', DEFAULT_LIGHT)"
          />
        </div>

        <SlideDown>
          <div v-if="isOverridden">
            <div class="control-row mt-2">
              <div class="control-group half">
                <label>Brightness</label>
                <CustomSlider
                  :model-value="label.lightBrightness ?? defaults.lightBrightness"
                  aria-label="Brightness"
                  :min="0"
                  :max="100"
                  show-value
                  @update:model-value="emit('update', { lightBrightness: $event })"
                />
              </div>
              <div class="control-group half">
                <label>Color</label>
                <ColorPicker
                  :model-value="label.lightColor"
                  aria-label="LED Color"
                  @update:model-value="emit('update', { lightColor: $event })"
                />
              </div>
            </div>
            <div class="control-row mt-2">
              <div class="control-group half">
                <label>Effect</label>
                <CustomSelect
                  :model-value="label.lightEffect"
                  aria-label="Effect"
                  :options="EFFECT_OPTIONS"
                  @update:model-value="emit('update', { lightEffect: $event })"
                />
              </div>
            </div>
          </div>
        </SlideDown>
      </div>
    </div>
  </EditorSection>
</template>

<style scoped>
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

.reset-light-btn {
  height: 28px;
}
</style>
