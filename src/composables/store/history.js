/** @import { Ref } from 'vue' */
/** @import { Deck, Label } from '../../types.js' */

import { computed, shallowRef, toRaw, watch } from 'vue'

const MAX_STEPS = 100
// Changes of the same thing within this time (ms) are one step: the letters of a text, the way of a slider
export const MERGE_DELAY = 1000

/** @typedef {Record<string, unknown>} Values */
/**
 * A copy of the project. Nothing changes it, so copies share the labels and decks that are the same in both.
 *
 * @typedef {{ labels: Label[], decks: Deck[], settings: Values, others: Values }} Snapshot
 */
/**
 * `changed` names what differs, such as 'label-3-text': see changesBetween().
 *
 * @typedef {{ before: Snapshot, after: Snapshot, changed: string[] }} Step
 */

/** @param {unknown} a @param {unknown} b */
const isSameValue = (a, b) =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((item, i) => item === b[i])
    : a === b

/**
 * The keys whose values differ.
 *
 * @param {object} a
 * @param {object} b
 */
const changedKeys = (a, b) => {
  const [before, after] = [/** @type {Values} */ (a), /** @type {Values} */ (b)]
  const keys = new Set([...Object.keys(before), ...Object.keys(after)])
  return [...keys].filter((key) => !isSameValue(before[key], after[key]))
}

/**
 * @template {{ id: string }} T
 * @param {T[]} before
 * @param {T[]} after
 * @param {string} kind - 'label' or 'deck'
 */
const changedItems = (before, after, kind) => {
  if (before === after) return []
  if (before.length !== after.length || before.some((item, i) => item.id !== after[i].id))
    return [`${kind}s`]
  return before.flatMap((item, i) =>
    changedKeys(item, after[i])
      // Both directions of a move are one thing
      .map((key) => `${kind}-${item.id}-${key.replace(/Offset[XY]$/, 'Offset')}`),
  )
}

// Two quick clicks on Delete or Add are two steps
const isListChange = (/** @type {string[]} */ changed) =>
  changed.includes('labels') || changed.includes('decks')

/**
 * Names what differs between two snapshots. The `others` don't count: they are no step of their own.
 *
 * @param {Snapshot} before
 * @param {Snapshot} after
 */
const changesBetween = (before, after) => [
  ...new Set([
    ...changedItems(before.labels, after.labels, 'label'),
    ...changedItems(before.decks, after.decks, 'deck'),
    ...changedKeys(before.settings, after.settings).map((key) => `setting-${key}`),
  ]),
]

/**
 * Copies a list, but keeps the earlier copy of what is still the same.
 *
 * @template {{ id: string }} T
 * @param {T[]} items
 * @param {T[]} earlier
 * @param {(item: T, earlier: T | undefined) => T} copy
 */
const copyItems = (items, earlier, copy) => {
  const earlierById = new Map(earlier.map((item) => [item.id, item]))
  const copies = toRaw(items).map((item) => {
    const raw = toRaw(item)
    const old = earlierById.get(raw.id)
    const copied = copy(raw, old)
    return old && changedKeys(old, copied).length === 0 ? old : copied
  })
  return isSameValue(copies, earlier) ? earlier : copies
}

/** @param {Label} label @returns {Label} */
const copyLabel = (label) => ({ ...label })

/** @param {Deck} deck @param {Deck} [earlier] @returns {Deck} */
const copyDeck = (deck, earlier) => {
  const slots = { ...deck.slots }
  const isSame = earlier && changedKeys(earlier.slots, slots).length === 0
  return { ...deck, slots: isSame ? earlier.slots : slots }
}

/** @param {Record<string, Ref<unknown>>} refs @returns {Values} */
const copyValues = (refs) =>
  Object.fromEntries(
    Object.entries(refs).map(([key, { value }]) => [
      key,
      Array.isArray(value) ? [...value] : value,
    ]),
  )

/**
 * Undo and redo. A step is a change of a label, a deck or one of the `settings`, however it was made: a watcher
 * compares the project with its last copy, so no action has to know about it.
 *
 * @param {object} deps
 * @param {Ref<Label[]>} deps.labels
 * @param {Ref<Deck[]>} deps.decks
 * @param {Ref<string>} deps.activeDeckId
 * @param {Ref<string | null>} deps.selectedId
 * @param {Record<string, Ref<any>>} deps.settings - in the order in which they are set
 * @param {Record<string, Ref<any>>} deps.others - what is no step of its own, but comes back with a step that changed
 *   it, such as the tick for printing of a deleted label
 */
export function createHistory({ labels, decks, activeDeckId, selectedId, settings, others }) {
  const place = { activeDeckId, selectedId }

  /** @param {Snapshot} [earlier] @returns {Snapshot} */
  const copyProject = (earlier) => ({
    labels: copyItems(labels.value, earlier?.labels ?? [], copyLabel),
    decks: copyItems(decks.value, earlier?.decks ?? [], copyDeck),
    settings: copyValues(settings),
    others: { ...copyValues(others), ...copyValues(place) },
  })

  let current = copyProject()
  let lastChange = 0
  const undoSteps = shallowRef(/** @type {Step[]} */ ([]))
  const redoSteps = shallowRef(/** @type {Step[]} */ ([]))

  // Adds what changed since the last copy as a step, or to the last step if that goes on
  const record = () => {
    const before = current
    current = copyProject(before)
    const changed = changesBetween(before, current)
    if (changed.length === 0) return

    const now = Date.now()
    const last = undoSteps.value.at(-1)
    const goesOn =
      now - lastChange < MERGE_DELAY &&
      last &&
      !isListChange(changed) &&
      isSameValue(last.changed, changed)
    lastChange = now
    redoSteps.value = []
    undoSteps.value = goesOn
      ? [...undoSteps.value.slice(0, -1), { ...last, after: current }]
      : [...undoSteps.value, { before, after: current, changed }].slice(-MAX_STEPS)
  }

  /**
   * Takes the project from one side of a step to the other.
   *
   * @param {Snapshot} from
   * @param {Snapshot} to
   * @param {string[]} changed
   */
  const go = (from, to, changed) => {
    labels.value = to.labels.map(copyLabel)
    decks.value = to.decks.map((deck) => copyDeck(deck))
    for (const [key, setting] of Object.entries(settings)) setting.value = to.settings[key]
    for (const key of changedKeys(from.others, to.others)) {
      if (key in others) others[key].value = structuredClone(to.others[key])
    }
    // Show what changed: its deck, and its label in the editor
    if (changed.some((name) => !name.startsWith('setting-'))) {
      activeDeckId.value = /** @type {string} */ (to.others.activeDeckId)
      selectedId.value = /** @type {string | null} */ (to.others.selectedId)
    }
    current = copyProject(to)
    lastChange = 0
  }

  const undo = () => {
    record()
    const step = undoSteps.value.at(-1)
    if (!step) return
    undoSteps.value = undoSteps.value.slice(0, -1)
    redoSteps.value = [...redoSteps.value, step]
    go(step.after, step.before, step.changed)
  }

  const redo = () => {
    record()
    const step = redoSteps.value.at(-1)
    if (!step) return
    redoSteps.value = redoSteps.value.slice(0, -1)
    undoSteps.value = [...undoSteps.value, step]
    go(step.before, step.after, step.changed)
  }

  /** What follows is a step of its own, even right after a change of the same thing. */
  const endStep = () => {
    record()
    lastChange = 0
  }

  /** Forgets all steps: the project as it is now is the start. */
  const clearHistory = () => {
    current = copyProject()
    lastChange = 0
    undoSteps.value = []
    redoSteps.value = []
  }

  // After all other watchers, whose changes belong to the same step
  watch([labels, decks, ...Object.values({ ...settings, ...others, ...place })], record, {
    deep: true,
    flush: 'post',
  })

  const canUndo = computed(() => undoSteps.value.length > 0)
  const canRedo = computed(() => redoSteps.value.length > 0)

  return { undo, redo, canUndo, canRedo, endStep, clearHistory }
}
