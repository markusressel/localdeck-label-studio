<script setup>
import { Icon } from '@iconify/vue'
import AlertBox from './AlertBox.vue'
import CustomInput from './CustomInput.vue'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { iconFromText, resolveShortCode, withoutOuterColons } from './iconPicker/iconText.js'
import { useIconSearch } from './iconPicker/useIconSearch.js'
import { usePopover } from './popover/usePopover.js'

const model = defineModel({ type: String, default: '' })

// Header plus about seven rows of icons
const DROPDOWN_MAX_HEIGHT = 440
const DROPDOWN_GAP = 4

const listId = useId()
const pickerRef = useTemplateRef('pickerRef')
const dropdownRef = useTemplateRef('dropdownRef')
const contentRef = useTemplateRef('contentRef')

const { emojis, icons, isSearching, hasFailed, search, cancel, reset } = useIconSearch()

// What was typed since the icon last changed or the list closed; null: the field shows the icon
/** @type {import('vue').ShallowRef<string | null>} */
const typedText = shallowRef(null)
const fieldText = computed(() => typedText.value ?? model.value ?? '')

// A new icon (chosen, typed, or from the parent) takes the place of the typed text
watch(model, () => {
  typedText.value = null
})

const emojiHeadline = computed(() => (fieldText.value.length > 1 ? 'Matching Emojis' : 'Emojis'))
const foundNoIcons = computed(
  () => icons.value.length === 0 && !isSearching.value && !hasFailed.value,
)

// Escape gives the focus back to the field: that focus must not open the list again
let focusFromClose = false

const {
  isOpen,
  style: dropdownStyle,
  open,
  close,
} = usePopover({
  anchorRef: pickerRef,
  popoverRef: dropdownRef,
  contentRef,
  gap: DROPDOWN_GAP,
  align: 'start',
  maxHeight: DROPDOWN_MAX_HEIGHT,
  focusTarget: () => {
    focusFromClose = true
    return pickerRef.value?.querySelector('input')
  },
  // Closed without a choice: the field shows the name of the current icon again
  onClose: () => {
    focusFromClose = false
    typedText.value = null
    reset()
  },
})

const onFocus = () => {
  if (focusFromClose) {
    focusFromClose = false
    return
  }
  open()
}

const onType = (/** @type {string} */ text) => {
  typedText.value = text
  open()

  const emoji = resolveShortCode(text)
  if (emoji) {
    cancel()
    typedText.value = emoji
    model.value = emoji
    return
  }

  const icon = iconFromText(text)
  if (icon !== null) model.value = icon
  search(withoutOuterColons(text))
}

const selectIcon = (/** @type {string} */ icon) => {
  close()
  model.value = icon
}

// Arrow Down goes from the field into the list, where Tab moves on
const onInputKeydown = (/** @type {KeyboardEvent} */ e) => {
  if (e.key !== 'ArrowDown') return
  e.preventDefault()
  if (!isOpen.value) {
    open()
    return
  }
  ;/** @type {HTMLElement} */ (dropdownRef.value?.querySelector('.icon-cell'))?.focus()
}
</script>

<template>
  <div ref="pickerRef" class="icon-picker-container">
    <CustomInput
      :model-value="fieldText"
      placeholder="Search icon (e.g. mdi:home or 🚀)"
      icon="mdi:magnify"
      aria-label="Search icon"
      role="combobox"
      aria-haspopup="dialog"
      :aria-controls="listId"
      :aria-expanded="String(isOpen)"
      :data-own-undo="typedText"
      @update:model-value="onType"
      @focus="onFocus"
      @click="open"
      @keydown="onInputKeydown"
    />

    <Teleport to="body">
      <div
        v-if="isOpen"
        :id="listId"
        ref="dropdownRef"
        class="picker-dropdown"
        :style="dropdownStyle"
        role="dialog"
        aria-label="Icon library"
      >
        <div class="dropdown-header">
          <div class="dropdown-title">
            <span class="header-label">Icon Library</span>
            <Icon v-if="isSearching" icon="mdi:loading" class="spin-animation searching-icon" />
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label="Close"
            title="Close"
            @click.prevent="close()"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>
        <div ref="contentRef" class="dropdown-content">
          <div v-if="emojis.length > 0">
            <div class="section-headline">
              {{ emojiHeadline }}
            </div>
            <div class="icon-grid emoji-grid">
              <button
                v-for="emoji in emojis"
                :key="emoji"
                type="button"
                class="icon-cell emoji-cell"
                :aria-label="emoji"
                @click.prevent="selectIcon(emoji)"
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <div class="section-headline mt-3">Iconify Icons</div>
          <AlertBox v-if="hasFailed" type="error">
            <strong>The icon search can't be reached.</strong> Check your internet connection, then
            type again. Emoji work without it.
          </AlertBox>
          <div v-if="foundNoIcons" class="empty-state" role="status">
            No icons found. Try another English word, such as "home" or "light".
          </div>
          <div v-else class="icon-grid">
            <button
              v-for="icon in icons"
              :key="icon"
              type="button"
              class="icon-cell"
              :title="icon"
              :aria-label="icon"
              @click.prevent="selectIcon(icon)"
            >
              <Icon :icon="icon" />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.icon-picker-container {
  position: relative;
  width: 100%;
}

.picker-dropdown {
  position: fixed;
  width: 360px;
  max-width: calc(100vw - 16px);
  box-sizing: border-box;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--card-border);
  background: rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
}

.dropdown-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-muted);
}

.searching-icon {
  color: var(--primary);
  font-size: 0.9rem;
}

.close-btn {
  padding: 2px;
  color: var(--text-muted);
  cursor: pointer;
  background: transparent;
  border: none;
  box-shadow: none;
  font-size: 1rem;
}

.close-btn:hover {
  background: transparent;
  color: var(--text-main);
}

.section-headline {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid var(--card-border);
}

.mt-3 {
  margin-top: 1rem;
}

.dropdown-content {
  padding: 0.75rem;
  min-height: 0;
  overflow-y: auto;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(54px, 1fr));
  gap: 4px;
}

.icon-cell {
  height: 54px;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 2.5rem;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  box-shadow: none;
  cursor: pointer;
  transition: background 0.1s;
}

.icon-cell:hover,
.icon-cell:focus-visible {
  background: var(--primary-transparent);
  color: var(--primary);
}

.icon-cell:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}

.emoji-cell {
  font-size: 2rem;
}

.empty-state {
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  padding: 1rem 0;
}
.spin-animation {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}
</style>
