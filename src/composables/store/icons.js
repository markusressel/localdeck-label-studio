/** @import { Ref } from 'vue' */
/** @import { IconDrawing, Label } from '../../types.js' */

import { computed, shallowRef, watch } from 'vue'
import { addIcon, getIcon, loadIcon } from '@iconify/vue'
import { isEmoji } from '../../utils/emojiUtils.js'
import { cleanDrawing } from '../../utils/iconDrawing.js'

/**
 * The drawings of the icons on the labels. They come from the Iconify API once, and are then part of the project: so it
 * looks the same without the network, and also if Iconify drops an icon.
 *
 * @param {object} deps
 * @param {Ref<Label[]>} deps.labels
 */
export function createIcons({ labels }) {
  // The icons that are there, by name. The drawing is null if it can't be saved: a few icons move, or bring a style
  const loadedIcons = shallowRef(/** @type {Map<string, IconDrawing | null>} */ (new Map()))

  const usedIcons = computed(
    () => new Set(labels.value.flatMap(({ icon }) => (icon && !isEmoji(icon) ? [icon] : []))),
  )

  /** The drawings to save: those of the icons on the labels. */
  const projectIcons = computed(() =>
    Object.fromEntries(
      [...usedIcons.value].flatMap((name) => {
        const drawing = loadedIcons.value.get(name)
        return drawing ? [[name, drawing]] : []
      }),
    ),
  )

  const keep = (/** @type {string} */ name, /** @type {unknown} */ icon) => {
    loadedIcons.value = new Map(loadedIcons.value).set(name, cleanDrawing(icon))
  }

  /**
   * Takes the drawings of a project that is opened. One that the app has already stays: a file can't change the icons of
   * the buttons.
   *
   * @param {Record<string, IconDrawing>} [icons]
   */
  const takeIcons = (icons = {}) => {
    for (const [name, drawing] of Object.entries(icons)) {
      if (!getIcon(name)) addIcon(name, drawing)
    }
  }

  // The names as one text: editing a label changes nothing here
  watch(
    () => [...usedIcons.value].join('\n'),
    () => {
      for (const name of usedIcons.value) {
        if (loadedIcons.value.has(name)) continue
        const icon = getIcon(name)
        if (icon) keep(name, icon)
        else
          loadIcon(name).then(
            (loaded) => keep(name, loaded),
            // The print view tells the user (iconsNotLoaded)
            () => console.warn(`The icon ${name} could not be loaded`),
          )
      }
    },
  )

  /**
   * The icons of these labels that are not there: they don't exist, or Iconify can't be reached.
   *
   * @param {Label[]} shownLabels
   */
  const iconsNotLoaded = (shownLabels) => [
    ...new Set(
      shownLabels.flatMap(({ icon, image }) =>
        icon && !image && usedIcons.value.has(icon) && !loadedIcons.value.has(icon) ? [icon] : [],
      ),
    ),
  ]

  return { projectIcons, takeIcons, iconsNotLoaded }
}
