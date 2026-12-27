/** @import { Label } from '../types.js' */

/** What a label is called in a list or by a screen reader: its text on one line, or its icon. */
export const labelName = (/** @type {Label} */ { text, icon }) =>
  text?.trim().replace(/\s+/g, ' ') || icon?.replace(/^mdi:/, '').replaceAll('-', ' ') || 'Unnamed'
