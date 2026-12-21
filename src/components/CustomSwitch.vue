<script setup>
import { useCheckedModel } from './formControls/useCheckedModel.js'

const model = defineModel({
  type: /** @type {import('vue').PropType<boolean | unknown[] | null>} */ ([Boolean, Array]),
  default: false,
})

const { value } = defineProps({
  value: {
    type: [String, Number, Boolean, Object],
    default: null,
  },
})

const { isChecked, toggle } = useCheckedModel(model, () => value)
</script>

<template>
  <div
    class="custom-switch-wrapper"
    role="switch"
    tabindex="0"
    :aria-checked="isChecked"
    :class="{ 'is-checked': isChecked }"
    @keydown.space.prevent="toggle"
    @keydown.enter.prevent="toggle"
    @click.prevent="toggle"
  >
    <div class="switch-track">
      <div class="switch-thumb"></div>
    </div>
    <span v-if="$slots.default" class="switch-label">
      <slot></slot>
    </span>
  </div>
</template>

<style scoped>
.custom-switch-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
  font-size: 0.85rem;
  color: var(--text-main);
  transition: opacity 0.2s;
}

.switch-track {
  width: 36px;
  height: 20px;
  border-radius: 10px;
  background: var(--input-border);
  position: relative;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  flex-shrink: 0;
  border: 1px solid transparent;
}

.custom-switch-wrapper:hover .switch-track {
  border-color: var(--primary-transparent);
}

.custom-switch-wrapper.is-checked .switch-track {
  background: var(--primary);
}

.switch-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffffff;
  position: absolute;
  top: 2px;
  left: 3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.custom-switch-wrapper.is-checked .switch-thumb {
  transform: translateX(16px);
}

.switch-label {
  line-height: 1.2;
}

.custom-switch-wrapper:focus-visible .switch-track {
  box-shadow: 0 0 0 3px var(--primary-transparent);
}
</style>
