import { describe, it, expect } from 'vitest'
import { emojify, isEmoji, listEmojis } from '../utils/emojiUtils.js'

describe('isEmoji', () => {
  it('matches modern emojis using unicode property escapes', () => {
    expect(isEmoji('▶️')).toBe(true) // Variation selector
    expect(isEmoji('⚙️')).toBe(true)
    expect(isEmoji('🔥')).toBe(true)
    expect(isEmoji('a')).toBe(false)
    expect(isEmoji('mdi:home')).toBe(false)
    expect(isEmoji('')).toBe(false)
  })

  it('accepts shortcodes only with colons', () => {
    expect(isEmoji(':fire:')).toBe(true)
    // Bare words that happen to be shortcode names are icon search terms
    expect(isEmoji('fire')).toBe(false)
    expect(isEmoji('lock')).toBe(false)
    expect(isEmoji(':no_such_emoji:')).toBe(false)
    expect(isEmoji(':constructor:')).toBe(false)
  })
})

describe('emojify', () => {
  it.each([
    [':fire:', '🔥'],
    [':+1: and :flag-de:', '👍 and :flag-de:'],
    ['On :fire::rocket: now', 'On 🔥🚀 now'],
    [':100:', '💯'],
    ['Time 12:30:45', 'Time 12:30:45'],
    [':no_such_emoji:', ':no_such_emoji:'],
    [':constructor:', ':constructor:'],
    ['🔥', '🔥'],
    ['', ''],
  ])('%s', (text, shown) => {
    expect(emojify(text)).toBe(shown)
  })
})

it('lists the emoji with their names', () => {
  expect(listEmojis()).toContainEqual({ name: 'fire', emoji: '🔥' })
})
