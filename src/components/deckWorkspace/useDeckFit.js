/** @import { ElementRef } from '../../types.js' */

import { computed, ref } from 'vue'
import { useResizeObserver } from '../../composables/useResizeObserver.js'
import { capSizePx } from '../../utils/capSize.js'

// How large the keys are drawn, 1 is the real size
const DEFAULT_SCALE = 1.5
const MIN_SCALE = 0.5
const MAX_SCALE = 2.5

// As DeckWorkspace.vue and DeviceGrid.vue style them, in px
export const KEY_GAP = 6
export const DEVICE_PADDING = 16
export const DEVICE_MARGIN = 20
const FRAME = 2 * (DEVICE_PADDING + DEVICE_MARGIN + 1)

/**
 * Fits the deck into its panel: the keys are as large as the panel has room for, and the panel is by default as high as
 * the deck needs in a comfortable size.
 *
 * @param {object} options
 * @param {ElementRef} options.panelRef
 * @param {ElementRef} options.headerRef
 * @param {ElementRef} options.spaceRef - the part of the panel that shows the deck
 * @param {() => { columns: number, rows: number, labelWidth: number, labelHeight: number }} options.deck - sizes in mm
 */
export function useDeckFit({ panelRef, headerRef, spaceRef, deck }) {
  const space = ref({ width: 0, height: 0 })
  // What the panel holds besides the deck: its header and border
  const besides = ref(0)
  useResizeObserver([panelRef, headerRef, spaceRef], () => {
    const [panel, header, box] = [panelRef.value, headerRef.value, spaceRef.value]
    if (!panel || !header || !box) return
    // Not the client size, which a scrollbar changes
    space.value = { width: box.offsetWidth, height: box.offsetHeight }
    besides.value = header.offsetHeight + panel.offsetHeight - panel.clientHeight
  })

  // The deck in one direction: keys that grow with the scale, and what stays the same
  const across = computed(() => {
    const { columns, labelWidth } = deck()
    return { keys: columns * capSizePx(labelWidth), fixed: FRAME + (columns - 1) * KEY_GAP }
  })
  const down = computed(() => {
    const { rows, labelHeight } = deck()
    return { keys: rows * capSizePx(labelHeight), fixed: FRAME + (rows - 1) * KEY_GAP }
  })

  const widthScale = computed(() => (space.value.width - across.value.fixed) / across.value.keys)
  const heightScale = computed(() => (space.value.height - down.value.fixed) / down.value.keys)

  /** @param {number} scale @param {number} max */
  const clamp = (scale, max) => Math.max(MIN_SCALE, Math.min(scale, max))

  const scale = computed(() => clamp(Math.min(widthScale.value, heightScale.value), MAX_SCALE))
  const fitHeight = computed(() => {
    const comfortable = clamp(widthScale.value, DEFAULT_SCALE)
    return Math.ceil(besides.value + down.value.fixed + down.value.keys * comfortable)
  })

  return { scale, fitHeight }
}
