import { emojify, isEmoji } from '../../utils/emojiUtils.js'

const ICON_NAME = /^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/

/**
 * The text to search for: ":mdi:lock:" may be typed like an emoji short code.
 *
 * @param {string} text
 */
export const withoutOuterColons = (text) => text.replace(/^:/, '').replace(/:$/, '')

/**
 * The text with its emoji short codes (:traffic_light:) replaced, or null if it has none.
 *
 * @param {string} text
 */
export const resolveShortCode = (text) => {
  const resolved = emojify(text)
  return resolved !== text && isEmoji(resolved) ? resolved : null
}

/**
 * The icon a typed text stands for: an emoji, a full icon name (mdi:lock), or '' for an emptied
 * field. Null for a text that only searches, like "lamp".
 *
 * @param {string} text
 */
export const iconFromText = (text) => {
  if (!text || isEmoji(text)) return text
  const name = withoutOuterColons(text)
  return ICON_NAME.test(name) ? name : null
}
