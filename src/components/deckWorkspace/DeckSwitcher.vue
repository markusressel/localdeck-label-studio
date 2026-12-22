<script setup>
/** @import { Deck } from '../../types.js' */
import { computed, ref } from 'vue'
import { Icon } from '@iconify/vue'
import ConfirmDialog from '../ConfirmDialog.vue'
import CustomSelect from '../CustomSelect.vue'

const activeDeckId = defineModel('activeDeckId', { type: String, required: true })

const { decks, activeDeck } = defineProps({
  decks: {
    type: /** @type {import('vue').PropType<Deck[]>} */ (Array),
    required: true,
  },
  activeDeck: { type: /** @type {import('vue').PropType<Deck>} */ (Object), required: true },
})

// add(name), and rename(name) and remove() for the active deck
const emit = defineEmits(['add', 'rename', 'remove'])

const deckOptions = computed(() => decks.map((d) => ({ value: d.id, label: d.name })))
const isLastDeck = computed(() => decks.length <= 1)

// The open dialog
/** @type {import('vue').Ref<'add' | 'rename' | 'delete' | null>} */
const openDialog = ref(null)

const addDeck = (/** @type {string} */ name) => {
  emit('add', name)
  openDialog.value = null
}

const renameDeck = (/** @type {string} */ name) => {
  emit('rename', name)
  openDialog.value = null
}

const removeDeck = () => {
  emit('remove')
  openDialog.value = null
}
</script>

<template>
  <CustomSelect
    v-model="activeDeckId"
    aria-label="Deck"
    :options="deckOptions"
    class="deck-select"
  />
  <div class="deck-actions">
    <button
      type="button"
      class="icon-btn"
      title="Add New Deck"
      aria-label="Add New Deck"
      @click="openDialog = 'add'"
    >
      <Icon icon="mdi:plus" />
    </button>
    <button
      type="button"
      class="icon-btn"
      title="Rename Deck"
      aria-label="Rename Deck"
      @click="openDialog = 'rename'"
    >
      <Icon icon="mdi:pencil" />
    </button>
    <button
      type="button"
      class="icon-btn"
      :disabled="isLastDeck"
      title="Delete Deck"
      aria-label="Delete Deck"
      @click="openDialog = 'delete'"
    >
      <Icon icon="mdi:trash-can-outline" />
    </button>
  </div>

  <ConfirmDialog
    v-if="openDialog === 'add'"
    key="add"
    title="Add a deck"
    message="Enter a name for the new deck:"
    initial-value="New Deck"
    confirm-label="Add"
    @confirm="addDeck"
    @cancel="openDialog = null"
  />
  <ConfirmDialog
    v-else-if="openDialog === 'rename'"
    key="rename"
    title="Rename the deck"
    message="Enter a new name for this deck:"
    :initial-value="activeDeck.name"
    confirm-label="Rename"
    @confirm="renameDeck"
    @cancel="openDialog = null"
  />
  <ConfirmDialog
    v-else-if="openDialog === 'delete'"
    key="delete"
    title="Delete the deck?"
    :message="`The deck “${activeDeck.name}” is deleted. Its labels stay in the label library.`"
    confirm-label="Delete"
    danger
    @confirm="removeDeck"
    @cancel="openDialog = null"
  />
</template>

<style scoped>
.deck-select {
  width: 200px;
  font-weight: 600;
}

.deck-actions {
  display: flex;
  gap: 0.25rem;
  margin-left: 0.5rem;
}

.deck-actions .icon-btn:disabled {
  opacity: 0.3;
}
</style>
