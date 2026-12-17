<template>
  <div class="icon-picker-container" ref="pickerRef">
    <CustomInput 
      v-model="searchQuery" 
      @focus="isOpen = true"
      placeholder="Search icon (e.g. mdi:home or 🚀)" 
      icon="mdi:magnify"
    />

    <div class="picker-dropdown" v-if="isOpen">
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0.75rem; border-bottom: 1px solid var(--card-border); background: rgba(0,0,0,0.2);">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--text-muted);">Icon Library</span>
          <Icon v-if="isSearching" icon="mdi:loading" class="spin-animation" style="color: var(--primary); font-size: 0.9rem;" />
        </div>
        <button class="icon-btn" @click.prevent="closePicker" style="padding: 2px; color: var(--text-muted); cursor: pointer; background: transparent; border: none;">
          <Icon icon="mdi:close" style="font-size: 1rem;" />
        </button>
      </div>
      <div class="dropdown-content">
        <div v-if="displayedEmojis.length > 0">
          <div class="section-headline">{{ searchQuery && searchQuery.length > 1 ? 'Matching Emojis' : 'Emojis' }}</div>
          <div class="icon-grid emoji-grid">
            <div 
              v-for="emoji in displayedEmojis" 
              :key="emoji" 
              class="icon-cell emoji-cell" 
              @click.prevent="selectIcon(emoji)"
            >
              {{ emoji }}
            </div>
          </div>
        </div>

        <div class="section-headline mt-3">Iconify Icons</div>
        <div v-if="iconifyResults.length === 0 && !isSearching" class="empty-state">
          Type to search icons (e.g. 'home', 'arrow', 'user')...
        </div>
        <div v-else class="icon-grid">
          <div 
            v-for="icon in iconifyResults" 
            :key="icon" 
            class="icon-cell" 
            :title="icon"
            @click.prevent="selectIcon(icon)"
          >
            <Icon :icon="icon" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import CustomInput from './CustomInput.vue'
import { ref, watch, onMounted, onUnmounted } from 'vue'

import Fuse from 'fuse.js'

const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const pickerRef = ref(null)
const isOpen = ref(false)
const searchQuery = ref(props.modelValue)
const isSearching = ref(false)
const popularIcons = [
  'mdi:home', 'mdi:lock', 'mdi:settings', 'mdi:account', 'mdi:camera', 
  'mdi:heart', 'mdi:star', 'mdi:check', 'mdi:close', 'mdi:menu', 
  'mdi:magnify', 'mdi:power', 'mdi:play', 'mdi:pause', 'mdi:stop', 'mdi:lightbulb'
]
const iconifyResults = ref([...popularIcons])

const popularIconsFuse = new Fuse(popularIcons, {
  threshold: 0.4,
  distance: 100
})

const popularEmojis = [
  '😀','😂','😊','😍','😎','😭','😡','🤔','👍','👎','👏','🙌','🤝','🔥','✨','🌟',
  '❤️','💔','💯','✅','❌','🛑','⚠️','🚀','🛸','🚗','🏠','💻','📱','⌨️','🖱️','🎧',
  '🎮','🎵','🍔','🍕','☕','🍺','🎉','🎁','📅','⏰','💡','🔋','⚙️','🔧','🔒','🔓'
]
const displayedEmojis = ref([...popularEmojis])

const allEmojis = searchEmojis('')
const emojiFuse = new Fuse(allEmojis, {
  keys: ['name'],
  threshold: 0.4,
  distance: 100
})

// Simple check if string contains an emoji (non-ascii roughly)
import { isEmoji, emojify, searchEmojis } from '../utils/emojiUtils.js'

watch(() => props.modelValue, (newVal) => {
  if (newVal !== searchQuery.value) {
    searchQuery.value = newVal
  }
})

const isIconName = (str) => /^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/.test(str)

let searchTimeout = null
watch(searchQuery, (newVal) => {
  if (!isSelecting) isOpen.value = true
  if (!newVal) {
    emit('update:modelValue', '')
    iconifyResults.value = [...popularIcons]
    displayedEmojis.value = [...popularEmojis]
    clearTimeout(searchTimeout)
    return
  }
  
  // Auto-resolve emoji shortcodes like :traffic_light:
  const emojified = emojify(newVal)
  if (emojified !== newVal && isEmoji(emojified)) {
    emit('update:modelValue', emojified)
    searchQuery.value = emojified
    return
  }
  
  clearTimeout(searchTimeout)
  
  // Strip colons if the user typed :mdi:lock:
  const cleanVal = newVal.replace(/^:/, '').replace(/:$/, '')

  // Only a full icon name (mdi:lock) or an emoji becomes the icon; a search text like "lamp" doesn't.
  // selectIcon and closePicker set the field themselves and emit what is needed.
  if (!isSelecting) {
    if (isEmoji(newVal)) emit('update:modelValue', newVal)
    else if (isIconName(cleanVal)) emit('update:modelValue', cleanVal)
  }
  
  if (cleanVal.length > 1 && !isEmoji(cleanVal)) {
    searchTimeout = setTimeout(() => {
      searchIconify(cleanVal)
    }, 500)
  }
})

const searchIconify = async (query) => {
  if (!query || query.length < 2 || isEmoji(query)) return
  
  // Fuzzy search ALL emojis locally
  const fuseResults = emojiFuse.search(query)
  const emojiMatches = fuseResults.map(result => result.item.emoji)
  displayedEmojis.value = emojiMatches.slice(0, 32)
  
  if (query.length < 3) return // Iconify requires at least 3 chars
  
  // Instantly show local fuzzy matches for popular icons while waiting for API
  const localIconMatches = popularIconsFuse.search(query).map(r => r.item)
  if (localIconMatches.length > 0) {
    iconifyResults.value = localIconMatches
  }
  
  isSearching.value = true
  try {
    const res = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=100`)
    const data = await res.json()
    iconifyResults.value = data.icons || []
    
    // Force Iconify to render new results
    
  } catch (e) {
    console.error('Failed to search icons', e)
  } finally {
    isSearching.value = false
  }
}

let isSelecting = false
const selectIcon = (iconStr) => {
  isSelecting = true
  searchQuery.value = iconStr
  emit('update:modelValue', iconStr)
  isOpen.value = false
  setTimeout(() => isSelecting = false, 50)
}

// Close without a choice: the field shows the name of the current icon again
const closePicker = () => {
  isSelecting = true
  searchQuery.value = props.modelValue
  isOpen.value = false
  setTimeout(() => isSelecting = false, 50)
}

// Close on outside click
const handleClickOutside = (e) => {
  if (isOpen.value && pickerRef.value && !pickerRef.value.contains(e.target)) {
    closePicker()
  }
}
onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
.icon-picker-container {
  position: relative;
  width: 100%;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.icon-search-input {
  width: 100%;
  padding-right: 40px !important;
}


.picker-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  width: 360px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.5);
  z-index: 1000;
  display: flex;
  flex-direction: column;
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
  max-height: 400px;
  overflow-y: auto;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(54px, 1fr));
  gap: 4px;
}

.icon-cell {
  height: 54px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 2.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.1s;
}

.icon-cell:hover {
  background: var(--primary-transparent);
  color: var(--primary);
}

.emoji-cell {
  font-size: 2rem;
}

.loading, .empty-state {
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  padding: 1rem 0;
}
.spin-animation { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }
</style>
