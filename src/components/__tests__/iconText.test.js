import { describe, it, expect } from 'vitest'
import { iconFromText, resolveShortCode, withoutOuterColons } from '../iconPicker/iconText.js'

describe('iconFromText', () => {
  it.each([
    ['an emptied field', '', ''],
    ['an emoji', '🚀', '🚀'],
    ['an emoji with a variation selector', '⚙️', '⚙️'],
    ['a full icon name', 'mdi:lock-open', 'mdi:lock-open'],
    ['an icon name in colons', ':mdi:lock:', 'mdi:lock'],
    ['a search text', 'lamp', null],
    ['an icon name that is not finished', 'mdi:', null],
    ['an icon name with a space', 'mdi:lock open', null],
  ])('%s', (_, text, icon) => {
    expect(iconFromText(text)).toBe(icon)
  })
})

describe('resolveShortCode', () => {
  it.each([
    [':fire:', '🔥'],
    ['hi :fire:', 'hi 🔥'],
    [':no_such_emoji:', null],
    ['🔥', null],
    ['fire', null],
    ['', null],
  ])('%s', (text, resolved) => {
    expect(resolveShortCode(text)).toBe(resolved)
  })
})

it('removes only the colons around a text', () => {
  expect(withoutOuterColons(':mdi:lock:')).toBe('mdi:lock')
  expect(withoutOuterColons(':lam')).toBe('lam')
})
