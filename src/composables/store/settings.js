/** @import { LabelStyle, Look } from '../../types.js' */

import { ref, computed, watch } from 'vue'
import { isSameColor } from '../../utils/colorMath.js'
import { PREVIEW_2D_PRESETS } from '../../utils/projectFormat.js'

/**
 * The looks that one click gives to all labels: the default colors of the text, the icon and the background. A printer
 * can't print white, so white symbols stay clear on film.
 *
 * @type {Record<Look, { symbol: string, background: string }>}
 */
const LOOKS = {
  dark: { symbol: '#000000', background: 'transparent' },
  light: { symbol: '#ffffff', background: '#000000' },
}
const LOOK_NAMES = /** @type {Look[]} */ (Object.keys(LOOKS))

/**
 * Project settings: label size and material, the default label styles, the
 * light of all keys, the 2D preview and the sizes of the panels.
 */
export function createSettings() {
  const labelWidth = ref(14)
  const labelHeight = ref(14)
  const labelMaterial = ref('transparent')
  const globalLightColor = ref('#10b981')
  const globalLightBrightness = ref(80)
  const globalLightEffect = ref('static')
  const globalTextSize = ref(10)
  const globalTextColor = ref('#000000')
  const globalIconSize = ref(24)
  const globalIconColor = ref('#000000')
  const globalIconFlatten = ref(false)
  const globalBackgroundColor = ref('transparent')

  const zoomLevel = ref(2)
  /**
   * Height of the deck preview panel in px; null fits it to the deck.
   *
   * @type {import('vue').Ref<number | null>}
   */
  const deckPanelHeight = ref(null)
  // Height of the sidebar's Project Settings panel in px, while a label is being edited
  const globalPanelHeight = ref(400)
  const darkRoom = ref(false)

  const preview2dLedIntensity = ref(1.0)
  const preview2dTranslucency = ref(1.0)
  const preview2dFalloff = ref(0.0)

  // Choosing a material applies its 2D preset. Synchronous, so that loading a
  // project, which sets the material before the 2D values, keeps the saved
  // values instead of the preset overwriting them a moment later
  watch(
    labelMaterial,
    (newMat) => {
      const preset = PREVIEW_2D_PRESETS[newMat]
      if (!preset) return
      preview2dTranslucency.value = preset.preview2dTranslucency
      preview2dFalloff.value = preset.preview2dFalloff
    },
    { flush: 'sync' },
  )

  // Global defaults that labels inherit from; see utils/labelStyle.js
  /** @type {import('vue').ComputedRef<LabelStyle>} */
  const globalStyle = computed(() => ({
    textSize: globalTextSize.value,
    textColor: globalTextColor.value,
    iconSize: globalIconSize.value,
    iconColor: globalIconColor.value,
    iconFlatten: globalIconFlatten.value,
    backgroundColor: globalBackgroundColor.value,
    lightColor: globalLightColor.value,
    lightBrightness: globalLightBrightness.value,
    lightEffect: globalLightEffect.value,
  }))

  /** The look that the default colors make up now, or null for colors of the user's own. */
  const look = computed(
    () =>
      LOOK_NAMES.find((name) => {
        const { symbol, background } = LOOKS[name]
        return (
          isSameColor(globalTextColor.value, symbol) &&
          isSameColor(globalIconColor.value, symbol) &&
          isSameColor(globalBackgroundColor.value, background)
        )
      }) ?? null,
  )
  const applyLook = (/** @type {Look} */ name) => {
    const { symbol, background } = LOOKS[name]
    globalTextColor.value = symbol
    globalIconColor.value = symbol
    globalBackgroundColor.value = background
  }

  return {
    look,
    applyLook,
    labelWidth,
    labelHeight,
    labelMaterial,
    globalLightColor,
    globalLightBrightness,
    globalLightEffect,
    globalTextSize,
    globalTextColor,
    globalIconSize,
    globalIconColor,
    globalIconFlatten,
    globalBackgroundColor,
    globalStyle,
    zoomLevel,
    deckPanelHeight,
    globalPanelHeight,
    darkRoom,
    preview2dLedIntensity,
    preview2dTranslucency,
    preview2dFalloff,
  }
}
