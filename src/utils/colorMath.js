// Color conversions of the ColorPicker. Channels r, g, b are 0..255, alpha a is 0..1,
// hue h is 0..360 degrees, saturation s and value v are 0..100.

/** @typedef {{ r: number, g: number, b: number }} Rgb */
/** @typedef {Rgb & { a: number }} Rgba */
/** @typedef {{ h: number, s: number, v: number }} Hsv */

export const TRANSPARENT = 'transparent'

const HEX_PATTERN = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/**
 * Parses #RGB, #RGBA, #RRGGBB and #RRGGBBAA (the # is optional, case and surrounding spaces
 * don't matter). Returns null for anything else, 'transparent' included.
 *
 * @param {string | null | undefined} text
 * @returns {Rgba | null}
 */
export const parseHex = (text) => {
  if (typeof text !== 'string') return null
  const match = text.trim().match(HEX_PATTERN)
  if (!match) return null
  let digits = match[1]
  if (digits.length <= 4) digits = [...digits].map((d) => d + d).join('')
  const channel = (/** @type {number} */ i) => parseInt(digits.slice(i * 2, i * 2 + 2), 16)
  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    a: digits.length === 8 ? channel(3) / 255 : 1,
  }
}

const toHexByte = (/** @type {number} */ n) =>
  Math.round(Math.min(255, Math.max(0, n)))
    .toString(16)
    .padStart(2, '0')

/**
 * Always #rrggbbaa, the format the picker has always written into projects.
 *
 * @param {Rgb & { a?: number }} color
 */
export const toHex = ({ r, g, b, a = 1 }) =>
  '#' + toHexByte(r) + toHexByte(g) + toHexByte(b) + toHexByte(a * 255)

/**
 * The same color written in one form: #rrggbbaa, or 'transparent'; null for what is no color.
 *
 * @param {string | null | undefined} color
 */
export const normalizeColor = (color) => {
  if (color === TRANSPARENT) return TRANSPARENT
  const rgba = parseHex(color)
  return rgba ? toHex(rgba) : null
}

/**
 * @param {string | null | undefined} a
 * @param {string | null | undefined} b
 */
export const isSameColor = (a, b) => {
  const normalized = normalizeColor(a)
  return normalized !== null && normalized === normalizeColor(b)
}

/**
 * @param {Rgb} color
 * @returns {Hsv}
 */
export const rgbToHsv = ({ r, g, b }) => {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h /= 6
  }
  return { h: h * 360, s: max === 0 ? 0 : (d / max) * 100, v: max * 100 }
}

/**
 * @param {Hsv} color
 * @returns {Rgb}
 */
export const hsvToRgb = ({ h, s, v }) => {
  h = (((h % 360) + 360) % 360) / 360
  s /= 100
  v /= 100
  const i = Math.floor(h * 6)
  const f = h * 6 - i
  const p = v * (1 - s)
  const q = v * (1 - f * s)
  const t = v * (1 - (1 - f) * s)
  const [r, g, b] = [
    [v, t, p],
    [q, v, p],
    [p, v, t],
    [p, q, v],
    [t, p, v],
    [v, p, q],
  ][i % 6]
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

/** @param {Rgb} color */
export const cssRgb = ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`
