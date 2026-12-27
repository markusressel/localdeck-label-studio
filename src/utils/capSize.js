// The keycap is this much wider and higher than its label
const CAP_MARGIN_MM = 4

// CSS defines an inch as 96 px
const PX_PER_MM = 96 / 25.4

/** One side of a keycap in px, at a scale of 1. @param {number} labelSide - in mm */
export const capSizePx = (labelSide) => (labelSide + CAP_MARGIN_MM) * PX_PER_MM

/**
 * The size of a keycap on the screen, as a style object.
 *
 * @param {number} labelWidth - in mm
 * @param {number} labelHeight - in mm
 * @param {number} scale - 1 is the real size
 */
export const capSizeStyle = (labelWidth, labelHeight, scale) => ({
  width: `calc((${labelWidth + CAP_MARGIN_MM}mm) * ${scale})`,
  height: `calc((${labelHeight + CAP_MARGIN_MM}mm) * ${scale})`,
})
