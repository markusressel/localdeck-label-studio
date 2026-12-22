// Only the names and their emoji: the main file of emojilib adds the keywords of each emoji, which are many times larger
import emojiByName from 'emojilib/simplemap.json'

// A Map, so that names such as "constructor" find nothing
/** @type {Map<string, string>} */
const shortCodes = new Map(Object.entries(emojiByName))

/** @param {string | null | undefined} str */
export const isEmoji = (str) => {
  if (!str) return false
  if (/\p{Extended_Pictographic}/u.test(str)) return true
  // Shortcodes only count with colons (:fire:); bare words like "lock" are search terms
  return /^:[\w+-]+:$/.test(str) && shortCodes.has(str.slice(1, -1))
}

/**
 * Replaces :shortcode: sequences with their emoji. Other text between colons stays as it is.
 *
 * @param {string} str
 */
export const emojify = (str) =>
  str.replace(/:([\w+-]+):/g, (code, name) => shortCodes.get(name) ?? code)

/** All emoji with their names, for a search. */
export const listEmojis = () => Array.from(shortCodes, ([name, emoji]) => ({ name, emoji }))
