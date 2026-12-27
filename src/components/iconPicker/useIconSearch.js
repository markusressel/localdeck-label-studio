import { onBeforeUnmount, ref, shallowRef } from 'vue'
import Fuse from 'fuse.js'
import { isEmoji, listEmojis } from '../../utils/emojiUtils.js'
import { popularEmojis, popularIcons } from './popularIcons.js'

// Waits this long after the last key before it searches
const SEARCH_DELAY_MS = 500
// One character matches too much
const MIN_QUERY = 2
// The Iconify API needs at least this many characters
const MIN_ICONIFY_QUERY = 3
const MAX_EMOJI_MATCHES = 32
const ICONIFY_LIMIT = 100

const FUZZY = { threshold: 0.4, distance: 100 }

const popularIconsFuse = new Fuse(popularIcons, FUZZY)

/** @type {Fuse<{ name: string, emoji: string }> | undefined} */
let emojiFuse
// The index of all emoji takes a moment to build: only for the first search, and once for all pickers
const getEmojiFuse = () => (emojiFuse ??= new Fuse(listEmojis(), { ...FUZZY, keys: ['name'] }))

/**
 * @param {string} query
 * @param {AbortSignal} signal
 * @returns {Promise<string[]>}
 */
const fetchIconNames = async (query, signal) => {
  const res = await fetch(
    `https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=${ICONIFY_LIMIT}`,
    { signal },
  )
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return data.icons || []
}

/**
 * Finds emoji (locally) and icons (with the Iconify API) for a text. `emojis` and `icons` hold
 * the matches of the last search, or the popular ones. `hasFailed` tells that Iconify could not be reached.
 *
 * - `search(query)` ends the running search and starts one after a short delay. A query that is
 *   too short, or an emoji, shows the popular ones.
 * - `cancel()` ends the running search and keeps the matches.
 * - `reset()` ends it and shows the popular ones.
 */
export function useIconSearch() {
  const emojis = shallowRef(popularEmojis)
  const icons = shallowRef(popularIcons)
  const isSearching = ref(false)
  // Whether Iconify could not be reached for the last search
  const hasFailed = ref(false)

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer
  /**
   * The running request; an answer to an older one is dropped.
   *
   * @type {AbortController | null}
   */
  let controller = null

  const cancel = () => {
    clearTimeout(timer)
    controller?.abort()
    controller = null
    isSearching.value = false
    hasFailed.value = false
  }

  const reset = () => {
    cancel()
    emojis.value = popularEmojis
    icons.value = popularIcons
  }

  /**
   * @param {string} query
   * @param {string[]} popularMatches - what stays if Iconify can't be reached
   */
  const findIcons = async (query, popularMatches) => {
    const request = new AbortController()
    controller = request
    isSearching.value = true
    try {
      const names = await fetchIconNames(query, request.signal)
      if (request === controller) icons.value = names
    } catch (e) {
      if (request === controller) {
        console.error('Failed to search icons', e)
        icons.value = popularMatches
        hasFailed.value = true
      }
    } finally {
      if (request === controller) {
        controller = null
        isSearching.value = false
      }
    }
  }

  const run = (/** @type {string} */ query) => {
    emojis.value = getEmojiFuse()
      .search(query)
      .map((result) => result.item.emoji)
      .slice(0, MAX_EMOJI_MATCHES)

    if (query.length < MIN_ICONIFY_QUERY) return

    // Popular icons that match are there at once, while the request runs
    const popularMatches = popularIconsFuse.search(query).map((result) => result.item)
    if (popularMatches.length > 0) icons.value = popularMatches

    findIcons(query, popularMatches)
  }

  const search = (/** @type {string} */ query) => {
    if (query.length < MIN_QUERY || isEmoji(query)) {
      reset()
      return
    }
    cancel()
    timer = setTimeout(() => run(query), SEARCH_DELAY_MS)
  }

  onBeforeUnmount(cancel)

  return { emojis, icons, isSearching, hasFailed, search, cancel, reset }
}
