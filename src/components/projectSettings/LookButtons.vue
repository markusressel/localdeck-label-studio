<script setup>
/** @import { Look } from '../../types.js' */

// Two buttons that give all labels their colors with one click
defineProps({
  // The look the labels have now, null for other colors
  look: { type: /** @type {import('vue').PropType<Look | null>} */ (String), default: null },
})

const emit = defineEmits(['choose'])

/** @type {{ name: Look, text: string, title: string }[]} */
const LOOKS = [
  { name: 'dark', text: 'Dark on clear', title: 'Black symbols on a clear label' },
  {
    name: 'light',
    text: 'Light on black',
    title: 'Clear symbols on a black label: on film, only the symbols light up',
  },
]
</script>

<template>
  <div class="look-buttons" role="group" aria-label="Look of all labels">
    <button
      v-for="{ name, text, title } in LOOKS"
      :key="name"
      type="button"
      class="look-btn"
      :title="title"
      :aria-pressed="look === name"
      @click="emit('choose', name)"
    >
      <span class="sample" :class="name" aria-hidden="true">A</span>
      {{ text }}
    </button>
  </div>
</template>

<style scoped>
.look-buttons {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.look-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.6rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.15);
  border: 1px solid var(--card-border);
  color: var(--text-main);
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: none;
}

.look-btn:hover {
  border-color: var(--primary);
}

.look-btn[aria-pressed='true'] {
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 12%, transparent);
}

/* A small label on a key that is lit */
.sample {
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 4px;
  font-weight: 700;
}

.sample.dark {
  background: color-mix(in srgb, var(--primary) 45%, white);
  color: black;
}

.sample.light {
  background: black;
  color: color-mix(in srgb, var(--primary) 60%, white);
}
</style>
