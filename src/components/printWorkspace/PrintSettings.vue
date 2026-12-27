<script setup>
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import AlertBox from '../AlertBox.vue'
import CustomSelect from '../CustomSelect.vue'
import NumberStepper from '../NumberStepper.vue'

const format = defineModel('format', { type: String, required: true })
// Top margin of the printer in mm
const offsetY = defineModel('offsetY', { type: Number, required: true })

const { unplacedCount, missingIcons } = defineProps({
  // Ticked labels without a place on the sheet
  unplacedCount: { type: Number, required: true },
  // The names of the icons on the sheet that could not be loaded
  missingIcons: {
    type: /** @type {import('vue').PropType<string[]>} */ (Array),
    default: () => [],
  },
})

const emit = defineEmits(['print', 'close'])

const FORMAT_OPTIONS = [
  { value: 'A4', label: 'A4 (Portrait)' },
  { value: 'A4-L', label: 'A4 (Landscape)' },
  { value: 'Letter', label: 'US Letter' },
]

const unplacedText = computed(() =>
  unplacedCount === 1 ? "1 ticked label doesn't" : `${unplacedCount} ticked labels don't`,
)

const missingNames = computed(() => missingIcons.join(', '))

// The reminder names the format as the list shows it, not its stored value
const formatName = computed(
  () => FORMAT_OPTIONS.find((o) => o.value === format.value)?.label ?? format.value,
)
</script>

<template>
  <aside aria-labelledby="print-settings-title">
    <div class="print-settings">
      <h2 id="print-settings-title">Print Settings</h2>

      <div class="setting-group-vertical">
        <label>Paper Format</label>
        <CustomSelect v-model="format" aria-label="Paper Format" :options="FORMAT_OPTIONS" />
      </div>

      <div class="setting-group-vertical">
        <label>Printer Hardware Top Margin (mm)</label>
        <small>Shift labels down if your printer cuts them off.</small>
        <NumberStepper
          v-model="offsetY"
          aria-label="Printer Hardware Top Margin (mm)"
          :min="0"
          :max="50"
          :default-val="0"
        />
      </div>
    </div>

    <div class="print-actions-bottom">
      <AlertBox v-if="unplacedCount > 0" key="unplaced" type="error" class="print-overflow-warning">
        {{ unplacedText }} fit on the sheet and won't be printed. Untick labels, or choose a bigger
        <strong>Paper Format</strong>.
      </AlertBox>
      <AlertBox
        v-if="missingIcons.length > 0"
        key="missing-icons"
        type="error"
        class="missing-icons-warning"
      >
        <strong>Icons are missing on the print:</strong> {{ missingNames }} could not be loaded.
        Check your internet connection and reload the page, or choose other icons.
      </AlertBox>
      <AlertBox type="warning" class="paper-format-reminder">
        Please ensure your browser's print dialog is manually set to
        <strong>{{ formatName }}</strong> to match your preview.
      </AlertBox>
      <button type="button" class="primary print-now-btn" @click="emit('print')">
        <Icon icon="mdi:printer" /> Print
      </button>
      <button type="button" class="secondary exit-preview-btn" @click="emit('close')">
        Cancel
      </button>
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
.setting-group-vertical label {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-muted);
}
.setting-group-vertical small {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 0.25rem;
}
/* The field of NumberStepper looks different here than elsewhere, which it has no prop for yet */
.setting-group-vertical :deep(input[type='number']) {
  width: 100%;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--card-border);
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
}

.print-settings {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-right: 1rem;
}

.print-actions-bottom {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
  padding-top: 1.5rem;
  border-top: 1px solid var(--card-border);
}

.print-actions-bottom button {
  width: 100%;
}
</style>
