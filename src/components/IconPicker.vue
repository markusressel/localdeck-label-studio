<script setup>
import { Icon } from '@iconify/vue'
import CustomInput from './CustomInput.vue'
import { ref, shallowRef, watch, onBeforeUnmount, useTemplateRef } from 'vue'
import Fuse from 'fuse.js'
import { isEmoji, emojify, searchEmojis } from '../utils/emojiUtils.js'
import { usePopover } from './popover/usePopover.js'

const model = defineModel({ type: String, default: '' })

// Waits this long after the last key before it searches
const SEARCH_DELAY_MS = 500
// The Iconify API needs at least this many characters
const MIN_ICONIFY_QUERY = 3
const MAX_EMOJI_MATCHES = 32
const ICONIFY_LIMIT = 100
// Header plus about seven rows of icons
const DROPDOWN_MAX_HEIGHT = 440
const DROPDOWN_GAP = 4

const pickerRef = useTemplateRef('pickerRef')
const dropdownRef = useTemplateRef('dropdownRef')
const contentRef = useTemplateRef('contentRef')
// The first icon; a watcher below takes over later ones
// eslint-disable-next-line vue/no-ref-object-reactivity-loss
const searchQuery = ref(model.value ?? '')
const isSearching = ref(false)
const popularIcons = [
  'mdi:home',
  'mdi:lock',
  'mdi:settings',
  'mdi:account',
  'mdi:camera',
  'mdi:heart',
  'mdi:star',
  'mdi:check',
  'mdi:close',
  'mdi:menu',
  'mdi:magnify',
  'mdi:power',
  'mdi:play',
  'mdi:pause',
  'mdi:stop',
  'mdi:lightbulb',
]
const iconifyResults = shallowRef([...popularIcons])

const popularIconsFuse = new Fuse(popularIcons, {
  threshold: 0.4,
  distance: 100,
})

const popularEmojis = [
  '😀',
  '😂',
  '😊',
  '😍',
  '😎',
  '😭',
  '😡',
  '🤔',
  '👍',
  '👎',
  '👏',
  '🙌',
  '🤝',
  '🔥',
  '✨',
  '🌟',
  '❤️',
  '💔',
  '💯',
  '✅',
  '❌',
  '🛑',
  '⚠️',
  '🚀',
  '🛸',
  '🚗',
  '🏠',
  '💻',
  '📱',
  '⌨️',
  '🖱️',
  '🎧',
  '🎮',
  '🎵',
  '🍔',
  '🍕',
  '☕',
  '🍺',
  '🎉',
  '🎁',
  '📅',
  '⏰',
  '💡',
  '🔋',
  '⚙️',
  '🔧',
  '🔒',
  '🔓',
]
const displayedEmojis = shallowRef([...popularEmojis])

const emojiFuse = new Fuse(searchEmojis(''), {
  keys: ['name'],
  threshold: 0.4,
  distance: 100,
})

const isIconName = (str) => /^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/.test(str)

const inputEl = () => pickerRef.value?.querySelector('input')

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
    return inputEl()
  },
  // Closed without a choice: the field shows the name of the current icon again
  onClose: () => {
    focusFromClose = false
    cancelSearch()
    resetResults()
    setQuerySilently(model.value)
  },
})

const onFocus = () => {
  if (focusFromClose) {
    focusFromClose = false
    return
  }
  open()
}

// --- Search ---

let searchTimeout = null
// Every new search (or cancel) counts up; an answer for an older count is dropped
let searchSeq = 0
let searchController = null

const cancelSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = null
  searchSeq++
  searchController?.abort()
  searchController = null
  isSearching.value = false
}

const resetResults = () => {
  iconifyResults.value = [...popularIcons]
  displayedEmojis.value = [...popularEmojis]
}

const searchIconify = async (query) => {
  const seq = ++searchSeq

  // Fuzzy search ALL emojis locally
  displayedEmojis.value = emojiFuse
    .search(query)
    .map((result) => result.item.emoji)
    .slice(0, MAX_EMOJI_MATCHES)

  if (query.length < MIN_ICONIFY_QUERY) return

  // Instantly show local fuzzy matches for popular icons while waiting for API
  const localIconMatches = popularIconsFuse.search(query).map((r) => r.item)
  if (localIconMatches.length > 0) {
    iconifyResults.value = localIconMatches
  }

  isSearching.value = true
  const controller = new AbortController()
  searchController = controller
  try {
    const res = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=${ICONIFY_LIMIT}`,
      { signal: controller.signal },
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (seq !== searchSeq) return
    iconifyResults.value = data.icons || []
  } catch (e) {
    if (seq === searchSeq && e?.name !== 'AbortError') console.error('Failed to search icons', e)
  } finally {
    if (seq === searchSeq) {
      isSearching.value = false
      searchController = null
    }
  }
}

// --- The field ---

// A value set by the picker itself (a choice, a close, a new modelValue): no search, no emit
let silentValue = null
const setQuerySilently = (value) => {
  value = value ?? ''
  if (searchQuery.value === value) return
  silentValue = value
  searchQuery.value = value
}

watch(model, (newVal) => {
  // Another label was selected, or undo: show its icon without opening the list
  if ((newVal ?? '') !== searchQuery.value) setQuerySilently(newVal)
})

watch(searchQuery, (newVal) => {
  if (silentValue !== null && newVal === silentValue) {
    silentValue = null
    return
  }
  silentValue = null
  open()
  cancelSearch()

  if (!newVal) {
    model.value = ''
    resetResults()
    return
  }

  // Auto-resolve emoji shortcodes like :traffic_light:
  const emojified = emojify(newVal)
  if (emojified !== newVal && isEmoji(emojified)) {
    model.value = emojified
    setQuerySilently(emojified)
    return
  }

  // Strip colons if the user typed :mdi:lock:
  const cleanVal = newVal.replace(/^:/, '').replace(/:$/, '')

  // Only a full icon name (mdi:lock) or an emoji becomes the icon; a search text like "lamp" doesn't.
  if (isEmoji(newVal)) model.value = newVal
  else if (isIconName(cleanVal)) model.value = cleanVal

  if (cleanVal.length > 1 && !isEmoji(cleanVal)) {
    searchTimeout = setTimeout(() => searchIconify(cleanVal), SEARCH_DELAY_MS)
  } else {
    resetResults()
  }
})

const selectIcon = (iconStr) => {
  close()
  setQuerySilently(iconStr)
  model.value = iconStr
}

// Arrow Down goes from the field into the list, where Tab moves on
const onInputKeydown = (e) => {
  if (e.key !== 'ArrowDown') return
  e.preventDefault()
  if (!isOpen.value) {
    open()
    return
  }
  ;/** @type {HTMLElement} */ (dropdownRef.value?.querySelector('.icon-cell'))?.focus()
}

onBeforeUnmount(cancelSearch)
</script>

<template>
  <div ref="pickerRef" class="icon-picker-container">
    <CustomInput
      v-model="searchQuery"
      placeholder="Search icon (e.g. mdi:home or 🚀)"
      icon="mdi:magnify"
      aria-label="Search icon"
      aria-haspopup="dialog"
      :aria-expanded="String(isOpen)"
      @focus="onFocus"
      @click="open"
      @keydown="onInputKeydown"
    />

    <Teleport to="body">
      <div
        v-if="isOpen"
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
          <div v-if="displayedEmojis.length > 0">
            <div class="section-headline">
              {{ searchQuery && searchQuery.length > 1 ? 'Matching Emojis' : 'Emojis' }}
            </div>
            <div class="icon-grid emoji-grid">
              <button
                v-for="emoji in displayedEmojis"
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
          <div v-if="iconifyResults.length === 0 && !isSearching" class="empty-state">
            Type to search icons (e.g. 'home', 'arrow', 'user')...
          </div>
          <div v-else class="icon-grid">
            <button
              v-for="icon in iconifyResults"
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
