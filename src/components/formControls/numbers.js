// Number helpers shared by the numeric form controls (NumberStepper, CustomSlider)

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 */
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Number of decimals of a step: 1 -> 0, 0.05 -> 2, 1e-7 -> 7.
 *
 * @param {number} step
 */
export const decimalsOf = (step) => {
  const [mantissa, exponent] = String(step).split('e-')
  const decimals = (mantissa.split('.')[1] || '').length
  return exponent ? decimals + Number(exponent) : decimals
}

/**
 * Removes the floating-point noise of adding steps: 0.1 + 0.2 -> 0.3.
 *
 * @param {number} value
 * @param {number} step
 */
export const roundToStep = (value, step) => Number(value.toFixed(Math.min(decimalsOf(step), 100)))

/**
 * Snaps a value to the nearest step counted from min, e.g. steps of 0.5 from 1: 1, 1.5, 2, ...
 *
 * @param {number} value
 * @param {number} min
 * @param {number} step
 */
export const snapToStep = (value, min, step) => {
  return step > 0 ? roundToStep(min + Math.round((value - min) / step) * step, step) : value
}
