/** @import { ElementRef } from '../../types.js' */

import { computed, ref } from 'vue'

/**
 * The tile above or below: in the nearest row of that direction, the one closest to the same column.
 *
 * @param {HTMLElement[]} tiles
 * @param {HTMLElement} from
 * @param {1 | -1} direction - 1 is down
 */
const tileInNextRow = (tiles, from, direction) => {
  const beyond = tiles.filter((tile) => (tile.offsetTop - from.offsetTop) * direction > 0)
  if (!beyond.length) return from
  const distance = (/** @type {HTMLElement} */ tile) => Math.abs(tile.offsetTop - from.offsetTop)
  const nearestRow = Math.min(...beyond.map(distance))
  const row = beyond.filter((tile) => distance(tile) === nearestRow)
  const aside = (/** @type {HTMLElement} */ tile) => Math.abs(tile.offsetLeft - from.offsetLeft)
  return row.reduce((best, tile) => (aside(tile) < aside(best) ? tile : best))
}

/** @type {Record<string, (tiles: HTMLElement[], index: number) => HTMLElement | undefined>} */
const MOVES = {
  ArrowLeft: (tiles, index) => tiles[index - 1],
  ArrowRight: (tiles, index) => tiles[index + 1],
  ArrowUp: (tiles, index) => tileInNextRow(tiles, tiles[index], -1),
  ArrowDown: (tiles, index) => tileInNextRow(tiles, tiles[index], 1),
  Home: (tiles) => tiles[0],
  End: (tiles) => tiles[tiles.length - 1],
}

/**
 * Tiles in rows that are one stop of the Tab key: the arrow keys, Home and End move between them.
 *
 * @param {ElementRef} listRef - the parent of the tiles, which holds nothing else
 * @param {() => number} count - the number of tiles
 */
export function useRovingFocus(listRef, count) {
  const lastFocused = ref(0)
  // The tile that Tab reaches, also after tiles were removed
  const tabStop = computed(() => Math.max(0, Math.min(lastFocused.value, count() - 1)))

  /** The attributes and listeners of a tile. */
  const tileFocus = (/** @type {number} */ index) => ({
    tabindex: index === tabStop.value ? 0 : -1,
    onFocus: () => {
      lastFocused.value = index
    },
    onKeydown: (/** @type {KeyboardEvent} */ e) => {
      const move = MOVES[e.key]
      if (!move || !listRef.value || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      // The arrows would scroll the list
      e.preventDefault()
      const tiles = /** @type {HTMLElement[]} */ ([...listRef.value.children])
      move(tiles, index)?.focus()
    },
  })

  return { tileFocus }
}
