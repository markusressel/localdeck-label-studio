<script setup>
/** @import { PrintEntry } from '../../types.js' */
/** @import { PrintGroup } from './checklistGroups.js' */
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import CustomCheckbox from '../CustomCheckbox.vue'
import { emojify, isEmoji } from '../../utils/emojiUtils.js'
import { groupChecklistItems } from './checklistGroups.js'

// The ids of the ticked entries
const selectedIds = defineModel('selectedIds', {
  type: /** @type {import('vue').PropType<string[]>} */ (Array),
  required: true,
})

const { items } = defineProps({
  // The entries that can be printed: printChecklistItems of the store
  items: { type: /** @type {import('vue').PropType<PrintEntry[]>} */ (Array), required: true },
})

const groups = computed(() => groupChecklistItems(items))

const selectedSet = computed(() => new Set(selectedIds.value))
const isSelected = (/** @type {PrintEntry} */ item) => selectedSet.value.has(item.id)
// A group has at least one entry
const isGroupFullySelected = (/** @type {PrintGroup} */ group) => group.items.every(isSelected)
const isGroupPartiallySelected = (/** @type {PrintGroup} */ group) =>
  group.items.some(isSelected) && !isGroupFullySelected(group)

// Ticks or unticks all entries of a group; the order of the other ticks stays
const toggleGroupSelection = (/** @type {PrintGroup} */ group) => {
  if (isGroupFullySelected(group)) {
    const groupIds = new Set(group.items.map((item) => item.id))
    selectedIds.value = selectedIds.value.filter((id) => !groupIds.has(id))
  } else {
    const missing = group.items.filter((item) => !isSelected(item)).map((item) => item.id)
    selectedIds.value = [...selectedIds.value, ...missing]
  }
}

// As the label shows it, with emoji for short codes
const nameOf = (/** @type {PrintEntry} */ { label }) => emojify(label.text || 'Unnamed')
</script>

<template>
  <aside aria-labelledby="print-labels-title">
    <h2 id="print-labels-title">Labels to Print</h2>

    <div class="setting-group-vertical checklist-panel">
      <div class="labels-checklist">
        <div v-for="group in groups" :key="group.id" class="checklist-group">
          <div class="checklist-group-header">
            <CustomCheckbox
              :model-value="isGroupFullySelected(group)"
              :indeterminate="isGroupPartiallySelected(group)"
              @update:model-value="toggleGroupSelection(group)"
            >
              {{ group.category }}
            </CustomCheckbox>
          </div>

          <div class="tree-children">
            <!-- Vertical main branch -->
            <div class="tree-branch"></div>

            <div v-for="item in group.items" :key="item.id" class="checklist-item">
              <!-- Horizontal sub-branch -->
              <div class="tree-twig"></div>

              <CustomCheckbox v-model="selectedIds" :value="item.id" class="checklist-checkbox">
                <div class="checklist-row">
                  <span class="checklist-name">
                    <template v-if="item.label.icon">
                      <span v-if="isEmoji(item.label.icon)" class="checklist-icon">{{
                        emojify(item.label.icon)
                      }}</span>
                      <Icon v-else :icon="item.label.icon" class="checklist-icon" />
                    </template>
                    <span class="checklist-text">{{ nameOf(item) }}</span>
                  </span>
                  <span v-if="item.hint" class="checklist-hint">
                    {{ item.hint }}
                  </span>
                </div>
              </CustomCheckbox>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
h2 {
  font-size: 1.25rem;
  margin: 0;
}

.setting-group-vertical {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* One group per deck, as a tree */
.checklist-panel {
  flex: 1;
  overflow: hidden;
}

.labels-checklist {
  overflow-y: auto;
  flex: 1;
  padding-right: 1rem;
}

.checklist-group {
  margin-bottom: 1.5rem;
}

.checklist-group-header {
  font-size: 0.75rem;
  color: var(--text-color);
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.tree-children {
  position: relative;
  margin-left: 9px;
}

.tree-branch,
.tree-twig {
  position: absolute;
  left: 0;
  background: var(--card-border);
  opacity: 0.6;
}

.tree-branch {
  top: -0.25rem;
  bottom: 0.65rem;
  width: 1px;
}

.tree-twig {
  top: 0.6rem;
  width: 0.8rem;
  height: 1px;
}

.checklist-item {
  position: relative;
  padding-left: 1.25rem;
  margin-bottom: 0.5rem;
}

.checklist-checkbox {
  font-size: 0.85rem;
  width: 100%;
}

.checklist-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.checklist-name {
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.checklist-icon {
  margin-right: 6px;
  vertical-align: middle;
  font-size: 1.1em;
  flex-shrink: 0;
}

.checklist-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.checklist-hint {
  font-size: 0.65rem;
  color: var(--text-muted);
  opacity: 0.7;
  margin-left: 0.5rem;
  flex-shrink: 0;
}
</style>
