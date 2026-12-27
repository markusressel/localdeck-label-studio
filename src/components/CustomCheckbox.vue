<script setup>
import { Icon } from '@iconify/vue'
import { useCheckedModel } from './formControls/useCheckedModel.js'

const model = defineModel({
  type: /** @type {import('vue').PropType<boolean | unknown[]>} */ ([Boolean, Array]),
  default: false,
})

const { value, indeterminate } = defineProps({
  value: {
    type: [String, Number, Boolean, Object],
    default: null,
  },
  // Some but not all children checked: shows [-] and reads as "mixed"
  indeterminate: {
    type: Boolean,
    default: false,
  },
})

const { isChecked, toggle } = useCheckedModel(model, () => value)
</script>

<template>
  <div
    class="custom-checkbox-wrapper"
    role="checkbox"
    tabindex="0"
    :aria-checked="indeterminate ? 'mixed' : isChecked"
    :class="{ 'is-checked': isChecked || indeterminate }"
    @keydown.space.prevent="toggle"
    @click.prevent="toggle"
  >
    <div class="checkbox-box">
      <div v-show="isChecked && !indeterminate" class="icon-wrapper"><Icon icon="mdi:check" /></div>
      <div v-show="indeterminate" class="icon-wrapper"><Icon icon="mdi:minus" /></div>
    </div>
    <span v-if="$slots.default" class="checkbox-label">
      <slot></slot>
    </span>
  </div>
</template>

<style scoped>
.custom-checkbox-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 24px;
  cursor: pointer;
  user-select: none;
  font-size: 0.85rem;
  color: var(--text-main);
  transition: color 0.2s;
}

.checkbox-label {
  flex: 1;
  min-width: 0; /* allows text overflow to work */
  line-height: 1.2;
}

.custom-checkbox-wrapper:hover .checkbox-box {
  border-color: var(--primary);
  background: var(--hover-bg);
}

.checkbox-box {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 2px solid var(--input-border);
  background: var(--input-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.custom-checkbox-wrapper.is-checked .checkbox-box {
  background: var(--primary);
  border-color: var(--primary);
}

.custom-checkbox-wrapper:focus-visible .checkbox-box {
  box-shadow: 0 0 0 3px var(--primary-transparent);
  border-color: var(--primary);
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>
