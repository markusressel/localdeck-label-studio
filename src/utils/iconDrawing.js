// The drawing of an icon as a project keeps it. A project file can come from anyone, and the drawing in it becomes part
// of the page as SVG code: so only plain shapes are let in, and everything that could run or load something is not.
/** @import { IconDrawing } from '../types.js' */

const SVG = 'http://www.w3.org/2000/svg'

const ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'rect',
  'defs',
  'use',
  'mask',
  'clipPath',
  'linearGradient',
  'radialGradient',
  'stop',
])

// Left out on purpose: style and class, and all handlers (on...)
const ATTRIBUTES = new Set([
  ...['d', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'dx', 'dy'],
  ...['width', 'height', 'points', 'pathLength', 'transform', 'viewBox', 'id', 'offset'],
  ...['fill', 'fill-opacity', 'fill-rule', 'clip-path', 'clip-rule', 'mask', 'opacity', 'color'],
  ...['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit'],
  ...['stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'vector-effect'],
  ...['stop-color', 'stop-opacity', 'gradientUnits', 'gradientTransform', 'spreadMethod'],
  ...['maskUnits', 'maskContentUnits', 'clipPathUnits', 'href', 'xlink:href'],
])

/** Values may only point to a part of the same drawing. @param {Attr} attribute */
const isSafeAttribute = ({ name, value }) => {
  if (!ATTRIBUTES.has(name)) return false
  if (name.endsWith('href')) return value.startsWith('#')
  return !/url\s*\(\s*(?!#)/i.test(value) && !value.includes('\\')
}

/** @param {Node} node @returns {boolean} */
const isSafeNode = (node) => {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.trim() === ''
  if (!(node instanceof Element)) return false
  return (
    node.namespaceURI === SVG &&
    ELEMENTS.has(node.nodeName) &&
    [...node.attributes].every(isSafeAttribute) &&
    [...node.childNodes].every(isSafeNode)
  )
}

/** Whether SVG code (the inside of an <svg>) only draws. @param {string} body */
const isSafeBody = (body) => {
  const xml = `<svg xmlns="${SVG}" xmlns:xlink="http://www.w3.org/1999/xlink">${body}</svg>`
  const { documentElement, childNodes } = new DOMParser().parseFromString(xml, 'image/svg+xml')
  return childNodes.length === 1 && [...documentElement.childNodes].every(isSafeNode)
}

const NUMBERS = /** @type {const} */ (['width', 'height', 'left', 'top', 'rotate'])
const FLIPS = /** @type {const} */ (['hFlip', 'vFlip'])

/**
 * The drawing with only its known fields, or null if it is none or could do more than draw.
 *
 * @param {unknown} value
 * @returns {IconDrawing | null}
 */
export const cleanDrawing = (value) => {
  const saved = /** @type {Partial<Record<string, unknown>> | null | undefined} */ (value)
  if (typeof saved?.body !== 'string' || !isSafeBody(saved.body)) return null
  /** @type {IconDrawing} */
  const drawing = { body: saved.body }
  for (const key of NUMBERS) {
    const number = saved[key]
    if (typeof number === 'number' && Number.isFinite(number) && number !== 0) drawing[key] = number
  }
  for (const key of FLIPS) if (saved[key] === true) drawing[key] = true
  return drawing
}
