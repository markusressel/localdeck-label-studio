<script setup>
import { Icon } from '@iconify/vue'
import {
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
} from 'reka-ui'
import { computed, ref, useTemplateRef } from 'vue'

const model = defineModel({
  type: /** @type {import('vue').PropType<string | number | null>} */ ([String, Number]),
  default: null,
})

const { options, ariaLabel } = defineProps({
  // [{ value, label }]; a value of null stands for an unset modelValue too
  options: {
    type: /** @type {import('vue').PropType<{ value: string | number | null, label: string }[]>} */ (
      Array
    ),
    required: true,
  },
  // The name of the field for screen readers
  ariaLabel: { type: String, default: undefined },
})

const LIST_GAP = 4
const WINDOW_MARGIN = 8

const wrapperRef = useTemplateRef('wrapperRef')
const isOpen = ref(false)
// The list lives in <body>: it takes the font weight of the select, as if it were inside it
const fontWeight = ref('')

const setOpen = (/** @type {boolean} */ open) => {
  if (open && wrapperRef.value) fontWeight.value = getComputedStyle(wrapperRef.value).fontWeight
  isOpen.value = open
}

const currentLabel = computed(() => {
  const value = model.value ?? null
  const option = options.find((o) => o.value === value)
  if (option) return option.label
  return value === null || value === '' ? 'Select...' : String(value)
})

// Tab closes the list and moves on from the select. Reka UI would ignore it
const leaveWithTab = () => {
  wrapperRef.value?.querySelector('button')?.focus()
  isOpen.value = false
}
</script>

<template>
  <div ref="wrapperRef" class="custom-select-wrapper">
    <SelectRoot v-model="model" :open="isOpen" @update:open="setOpen">
      <SelectTrigger class="custom-select-trigger" :aria-label="ariaLabel">
        <span class="trigger-label">{{ currentLabel }}</span>
        <Icon icon="mdi:chevron-down" class="chevron" />
      </SelectTrigger>
      <SelectPortal>
        <!-- The page stays usable while the list is open: a click beside it closes the list and does its work -->
        <SelectContent
          as-child
          position="popper"
          :side-offset="LIST_GAP"
          :collision-padding="WINDOW_MARGIN"
          :disable-outside-pointer-events="false"
          :body-lock="false"
          @keydown.tab.capture.stop="leaveWithTab"
        >
          <!-- An element of our own, as the scoped styles below don't reach the one of Reka UI -->
          <div class="custom-select-dropdown" :style="{ fontWeight }">
            <SelectItem
              v-for="option in options"
              :key="String(option.value)"
              :value="option.value"
              class="custom-select-option"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
            </SelectItem>
          </div>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </div>
</template>

<style scoped>
.custom-select-wrapper {
  position: relative;
  width: 100%;
}
.custom-select-trigger {
  width: 100%;
  padding: 0.6rem 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--input-border);
  background: var(--input-bg);
  color: inherit;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: inherit;
  line-height: inherit;
  text-align: left;
  box-shadow: none;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
  user-select: none;
}
.custom-select-trigger:hover,
.custom-select-trigger:focus-visible {
  border-color: var(--primary);
}
.custom-select-trigger:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--primary-transparent);
}
.custom-select-trigger:active {
  transform: none;
}
.trigger-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chevron {
  flex-shrink: 0;
  transition: transform 0.2s;
}
.custom-select-trigger[data-state='open'] .chevron {
  transform: rotate(180deg);
}
.custom-select-dropdown {
  width: var(--reka-select-trigger-width);
  max-height: var(--reka-select-content-available-height);
  box-sizing: border-box;
  background: var(--card-bg);
  border: 1px solid var(--input-border);
  border-radius: 6px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  z-index: 100000;
  overflow-y: auto;
}
.custom-select-option {
  padding: 0.6rem 0.8rem;
  font-size: 0.9rem;
  cursor: pointer;
  outline: none;
  transition: background 0.1s;
}
.custom-select-option[data-highlighted] {
  background: var(--hover-bg);
}
.custom-select-option[data-state='checked'] {
  background: var(--primary);
  color: white;
}
</style>
