import { describe, it, expect, afterEach, vi } from 'vitest'
import { fitWithin, readImageFile, MAX_IMAGE_SIZE } from '../utils/imageResize.js'

describe('fitWithin', () => {
  it('scales the longest side down to the limit, keeping the proportions', () => {
    expect(fitWithin(4000, 3000, 512)).toEqual({ width: 512, height: 384 })
    expect(fitWithin(1000, 4000, 512)).toEqual({ width: 128, height: 512 })
  })

  it('never makes a picture larger', () => {
    expect(fitWithin(300, 200, 512)).toEqual({ width: 300, height: 200 })
  })

  it('keeps at least one pixel', () => {
    expect(fitWithin(10000, 1, 512)).toEqual({ width: 512, height: 1 })
  })
})

describe('readImageFile', () => {
  let drawn
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  // jsdom has no image decoding and no canvas: fake a picture of the given size
  const fakePicture = (width, height) => {
    vi.stubGlobal(
      'Image',
      class {
        set src(value) {
          this.width = width
          this.height = height
          setTimeout(() => this.onload())
        }
      },
    )
    drawn = null
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function () {
      return {
        drawImage: (img, x, y, w, h) => {
          drawn = { w, h }
        },
      }
    })
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      (type) => `data:${type};base64,small`,
    )
  }

  it('scales a large photo down and keeps it a JPEG', async () => {
    fakePicture(4000, 3000)
    const result = await readImageFile(new File(['x'], 'photo.jpg', { type: 'image/jpeg' }))
    expect(drawn).toEqual({ w: MAX_IMAGE_SIZE, h: 384 })
    expect(result).toBe('data:image/jpeg;base64,small')
  })

  it('stores a large picture of another format as PNG, which keeps transparency', async () => {
    fakePicture(2000, 2000)
    const result = await readImageFile(new File(['x'], 'logo.webp', { type: 'image/webp' }))
    expect(result).toBe('data:image/png;base64,small')
  })

  it('keeps a small picture and an SVG drawing as they are', async () => {
    fakePicture(200, 200)
    expect(await readImageFile(new File(['x'], 'icon.png', { type: 'image/png' }))).toMatch(
      /^data:image\/png;base64,eA==/,
    )
    fakePicture(5000, 5000)
    expect(
      await readImageFile(new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })),
    ).toMatch(/^data:image\/svg\+xml/)
    expect(drawn).toBeNull()
  })
})
