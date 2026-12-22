<script setup>
import { Icon } from '@iconify/vue'
import { ref, computed, nextTick, useId, useTemplateRef } from 'vue'
import { usePopover } from './popover/usePopover.js'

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

const listId = useId()
const optionId = (/** @type {number} */ index) => `${listId}-option-${index}`

const wrapperRef = useTemplateRef('wrapperRef')
const triggerRef = useTemplateRef('triggerRef')
const dropdownRef = useTemplateRef('dropdownRef')
// The option the arrow keys are on
const activeIndex = ref(-1)

const selectedValue = computed(() => (model.value === undefined ? null : model.value))
const selectedIndex = computed(() => options.findIndex((o) => o.value === selectedValue.value))

const currentLabel = computed(() => {
  const opt = options[selectedIndex.value]
  if (opt) return opt.label
  const value = selectedValue.value
  return value === null || value === '' ? 'Select...' : String(value)
})

const {
  isOpen,
  style: dropdownStyle,
  open: openPopover,
  close,
} = usePopover({
  anchorRef: wrapperRef,
  popoverRef: dropdownRef,
  gap: LIST_GAP,
  align: 'start',
  matchWidth: true,
  focusTarget: () => triggerRef.value,
})

const scrollActiveIntoView = () => {
  if (activeIndex.value < 0) return
  dropdownRef.value?.children[activeIndex.value]?.scrollIntoView?.({ block: 'nearest' })
}

const open = async () => {
  activeIndex.value = Math.max(0, selectedIndex.value)
  // The list lives in <body>: it takes the font weight of the select, as it did inside it
  if (wrapperRef.value)
    dropdownStyle.value.fontWeight = getComputedStyle(wrapperRef.value).fontWeight
  await openPopover()
  await nextTick()
  scrollActiveIntoView()
}

const toggle = () => (isOpen.value ? close() : open())

const select = (/** @type {string | number | null} */ val) => {
  model.value = val
  close()
  triggerRef.value?.focus()
}

const moveTo = (/** @type {number} */ index) => {
  if (options.length === 0) return
  activeIndex.value = Math.max(0, Math.min(options.length - 1, index))
  nextTick(scrollActiveIntoView)
}

// The next option whose label starts with the typed letter, after the current one
const jumpToLetter = (/** @type {string} */ letter) => {
  const count = options.length
  for (let step = 1; step <= count; step++) {
    const index = (activeIndex.value + step) % count
    if (String(options[index].label).toLowerCase().startsWith(letter)) {
      moveTo(index)
      return true
    }
  }
  return false
}

// Escape is handled by the popover, which closes and keeps the focus here
const onKeydown = (/** @type {KeyboardEvent} */ e) => {
  if (!isOpen.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      open()
    }
    return
  }
  switch (e.key) {
    case 'ArrowDown':
      moveTo(activeIndex.value + 1)
      break
    case 'ArrowUp':
      moveTo(activeIndex.value - 1)
      break
    case 'Home':
      moveTo(0)
      break
    case 'End':
      moveTo(options.length - 1)
      break
    case 'Enter':
    case ' ': {
      const opt = options[activeIndex.value]
      if (opt) select(opt.value)
      else close()
      break
    }
    case 'Tab':
      close()
      return
    default:
      if (
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        jumpToLetter(e.key.toLowerCase())
      )
        break
      return
  }
  e.preventDefault()
}
</script>

<template>
  <div ref="wrapperRef" class="custom-select-wrapper">
    <button
      ref="triggerRef"
      type="button"
      class="custom-select-trigger"
      role="combobox"
      :aria-label="ariaLabel"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listId : undefined"
      :aria-activedescendant="isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined"
      @click.stop="toggle"
      @keydown="onKeydown"
    >
      <span class="trigger-label">{{ currentLabel }}</span>
      <Icon icon="mdi:chevron-down" class="chevron" :class="{ 'is-open': isOpen }" />
    </button>
    <Teleport to="body">
      <div
        v-if="isOpen"
        :id="listId"
        ref="dropdownRef"
        class="custom-select-dropdown"
        role="listbox"
        :style="dropdownStyle"
      >
        <!-- The focus stays on the button: it handles the keys and names the option with aria-activedescendant -->
        <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/interactive-supports-focus, vuejs-accessibility/mouse-events-have-key-events -->
        <div
          v-for="(opt, index) in options"
          :id="optionId(index)"
          :key="String(opt.value)"
          role="option"
          class="custom-select-option"
          :aria-selected="opt.value === selectedValue"
          :class="{
            'is-active': opt.value === selectedValue,
            'is-highlighted': index === activeIndex,
          }"
          @mousedown.prevent
          @mouseenter="activeIndex = index"
          @click.stop="select(opt.value)"
        >
          {{ opt.label }}
        </div>
      </div>
    </Teleport>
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
.chevron.is-open {
  transform: rotate(180deg);
}
.custom-select-dropdown {
  position: fixed;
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
  transition: background 0.1s;
}
.custom-select-option.is-highlighted {
  background: var(--hover-bg);
}
.custom-select-option.is-active {
  background: var(--primary);
  color: white;
}
</style>
