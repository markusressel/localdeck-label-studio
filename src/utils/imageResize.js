// Pictures uploaded for a label are saved inside the project, in the browser's
// storage of about 5 MB. A label is about 14 mm wide: 512 pixels are more than
// 900 dpi there, so larger pictures are scaled down before they are saved.
export const MAX_IMAGE_SIZE = 512

/**
 * The size that fits into maxSize x maxSize, keeping the proportions; never larger.
 *
 * @param {number} width
 * @param {number} height
 */
export function fitWithin(width, height, maxSize = MAX_IMAGE_SIZE) {
  const factor = Math.min(1, maxSize / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * factor)),
    height: Math.max(1, Math.round(height * factor)),
  }
}

/**
 * @param {Blob} file
 * @returns {Promise<string>}
 */
const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(/** @type {string} */ (reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

/**
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

// Formats a browser shows that are kept as they are when they are small enough
const KEPT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

/**
 * Read an image file as a data URL, scaled down to MAX_IMAGE_SIZE when larger.
 * SVG pictures are kept: they are drawings, sharp at any size. A JPEG stays a
 * JPEG; everything else becomes a PNG, which keeps transparent backgrounds.
 *
 * @param {Blob} file
 */
export async function readImageFile(file, maxSize = MAX_IMAGE_SIZE) {
  const original = await readAsDataUrl(file)
  if (file.type === 'image/svg+xml') return original

  let img
  try {
    img = await loadImage(original)
  } catch {
    // Not a picture the browser can show: keep it, the label shows what the browser can
    return original
  }
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  const fits = width <= maxSize && height <= maxSize
  if (!width || !height || (fits && KEPT_TYPES.includes(file.type))) return original

  const size = fitWithin(width, height, maxSize)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return original
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, size.width, size.height)
  return file.type === 'image/jpeg'
    ? canvas.toDataURL('image/jpeg', 0.92)
    : canvas.toDataURL('image/png')
}
