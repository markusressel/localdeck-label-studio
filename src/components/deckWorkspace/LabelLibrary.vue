<script setup>
/** @import { Label, PreviewSettings } from '../../types.js' */
import { computed, ref, useTemplateRef, watch } from 'vue'
import { Icon } from '@iconify/vue'
import CustomInput from '../CustomInput.vue'
import CustomSlider from '../CustomSlider.vue'
import { labelName } from '../../utils/labelName.js'
import LabelTile from './LabelTile.vue'
import { useRovingFocus } from './useRovingFocus.js'

const zoom = defineModel('zoom', { type: Number, required: true })
const isDragging = defineModel('isDragging', { type: Boolean, required: true })
const dropTarget = defineModel('dropTarget', {
  type: /** @type {import('vue').PropType<string | null>} */ (String),
  default: null,
})

const { labels, selectedId } = defineProps({
  labels: {
    type: /** @type {import('vue').PropType<Label[]>} */ (Array),
    required: true,
  },
  selectedId: {
    type: /** @type {import('vue').PropType<string | null>} */ (String),
    default: null,
  },
  // A Set of the ids of the labels on the keys of the deck, which are marked
  idsOnKeys: { type: /** @type {import('vue').PropType<Set<string>>} */ (Set), required: true },
  // See LabelTile.vue
  preview: {
    type: /** @type {import('vue').PropType<PreviewSettings>} */ (Object),
    required: true,
  },
})

// select(label), add(), fillDeck(), reorder(labelId, targetLabelId), command(name, label): see tileCommand.js.
// moveContent: see LabelPreview.vue
const emit = defineEmits(['select', 'add', 'fillDeck', 'reorder', 'moveContent', 'command'])

const MIN_ZOOM = 1
const MAX_ZOOM = 6
const ZOOM_STEP = 0.5
// Room for the frame of a label that is scrolled into view, in px
const TILE_MARGIN = 16
const zoomBy = (/** @type {number} */ step) => {
  zoom.value = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom.value + step))
}

const search = ref('')
const foundLabels = computed(() => {
  const query = search.value.toLowerCase().trim()
  if (!query) return labels
  const matches = (/** @type {string | undefined} */ value) =>
    value && value.toLowerCase().includes(query)
  return labels.filter((l) => matches(l.text) || matches(l.icon))
})

const add = () => {
  // A search would hide the new label
  search.value = ''
  emit('add')
}

// Shows the selected label, such as a new one at the end or the one of a clicked key. Not with scrollIntoView(),
// which would scroll the parts around the list, too
const listRef = useTemplateRef('listRef')
const { tileFocus } = useRovingFocus(listRef, () => foundLabels.value.length)
watch(
  [() => selectedId, () => labels.length],
  () => {
    const list = listRef.value
    const tile = /** @type {HTMLElement | null | undefined} */ (list?.querySelector('.is-selected'))
    if (!list || !tile) return
    const [view, box] = [list.getBoundingClientRect(), tile.getBoundingClientRect()]
    const toTop = box.top - view.top - TILE_MARGIN
    const toBottom = box.bottom - view.bottom + TILE_MARGIN
    // Its top matters more when it is higher than the list
    if (toTop < 0) list.scrollTop += toTop
    else if (toBottom > 0) list.scrollTop += Math.min(toTop, toBottom)
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="library-panel">
    <div class="section-header">
      <h2>Label Library</h2>
      <span class="badge">{{ labels.length }} items</span>

      <div class="library-search" data-own-undo>
        <CustomInput
          v-model="search"
          aria-label="Search labels"
          placeholder="Search labels..."
          icon="mdi:magnify"
          @keydown.esc="search = ''"
        />
      </div>

      <button type="button" class="outline-btn" title="Add new label to library" @click="add">
        <Icon icon="mdi:plus" /> New Label
      </button>
      <button
        type="button"
        class="outline-btn"
        title="Put labels that are not on this deck yet onto its empty keys"
        @click="emit('fillDeck')"
      >
        <Icon icon="mdi:playlist-plus" /> Fill Empty Deck Slots
      </button>

      <div class="spacer"></div>
      <div class="zoom-controls">
        <button
          type="button"
          class="plain-btn"
          title="Zoom out"
          aria-label="Zoom out"
          @click="zoomBy(-ZOOM_STEP)"
        >
          <Icon icon="mdi:magnify-minus" />
        </button>
        <div class="zoom-slider" title="Zoom Level">
          <CustomSlider
            v-model="zoom"
            aria-label="Zoom Level"
            :min="MIN_ZOOM"
            :max="MAX_ZOOM"
            :step="ZOOM_STEP"
          />
        </div>
        <button
          type="button"
          class="plain-btn"
          title="Zoom in"
          aria-label="Zoom in"
          @click="zoomBy(ZOOM_STEP)"
        >
          <Icon icon="mdi:magnify-plus" />
        </button>
        <span class="zoom-text">{{ zoom }}x</span>
      </div>
    </div>

    <div ref="listRef" class="interactive-grid" role="group" aria-label="Labels">
      <LabelTile
        v-for="(label, index) in foundLabels"
        :key="label.id"
        v-model:is-dragging="isDragging"
        v-model:drop-target="dropTarget"
        class="grid-item-wrapper"
        :class="{ 'is-in-preview': idsOnKeys.has(label.id) }"
        v-bind="tileFocus(index)"
        :aria-label="labelName(label)"
        :label="label"
        :preview="preview"
        :scale="zoom"
        :is-selected="selectedId === label.id"
        :drop-id="'lib-' + label.id"
        @click="emit('select', label)"
        @drop-label="emit('reorder', $event.labelId, label.id)"
        @command="emit('command', $event, label)"
        @move-content="(labelId, changes) => emit('moveContent', labelId, changes)"
      />
    </div>
  </div>
</template>

<style scoped>
.section-header {
  padding: 0.6rem 1.25rem;
  border-bottom: 1px solid var(--card-border);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  background: color-mix(in srgb, var(--slate-900) 90%, transparent);
  position: sticky;
  top: 0;
  z-index: 30;
}

.section-header > * {
  flex-shrink: 0;
  white-space: nowrap;
}

.section-header h2 {
  font-size: 1.1rem;
  margin: 0;
}

.badge {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.library-search {
  /* Gets narrower before the header needs a second row */
  flex: 4 1 90px;
  max-width: 200px;
}

.outline-btn {
  background: transparent;
  color: var(--primary);
  border: 1px dashed var(--primary);
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.outline-btn:hover {
  background: color-mix(in srgb, var(--primary) 10%, transparent);
}

.spacer {
  flex: 1;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--card-border);
}

.zoom-controls .plain-btn {
  color: var(--text-muted);
  font-size: 1.1rem;
}

.zoom-slider {
  width: 80px;
}

.zoom-text {
  font-size: 0.8rem;
  color: var(--text-muted);
  min-width: 3ch;
  text-align: right;
}

.interactive-grid {
  padding: 1rem 1.25rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-content: flex-start;
  overflow-y: auto;
  /* Room for the frame of a label that gets the focus */
  scroll-padding: 16px;
  flex: 1;
}

.grid-item-wrapper.is-in-preview {
  outline: 2px solid color-mix(in srgb, var(--primary) 60%, transparent);
  outline-offset: 4px;
}

.grid-item-wrapper:hover {
  transform: scale(1.02);
}

.grid-item-wrapper.is-selected {
  outline: 3px solid var(--primary);
  outline-offset: 4px;
}
</style>
