<script setup>
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import { isColorTransparent } from '../../utils/colorUtils.js'
import { emojify, isEmoji } from '../../utils/emojiUtils.js'

const { icon, color } = defineProps({
  // An icon name, an emoji or its short code; empty shows a placeholder
  icon: { type: String, default: '' },
  color: { type: String, required: true },
  // Draws the icon as a silhouette in the color
  flat: { type: Boolean, default: false },
})

const visibleColor = computed(() => (isColorTransparent(color) ? '#fff' : color))
</script>

<template>
  <div class="large-icon-preview" :style="{ color: visibleColor }">
    <template v-if="icon">
      <span v-if="isEmoji(icon)" class="emoji-large" :class="{ 'force-flat-icon': flat }">{{
        emojify(icon)
      }}</span>
      <Icon v-else :icon="icon" class="svg-large" :class="{ 'force-flat-icon': flat }" />
    </template>
    <div v-else class="placeholder-icon">
      <Icon icon="mdi:image-outline" />
    </div>
  </div>
</template>

<style scoped>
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
