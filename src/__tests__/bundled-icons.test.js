import { describe, it, expect } from 'vitest'
import bundled from '../assets/icons.json'

const code = import.meta.glob(['../**/*.{js,vue}', '!../**/__tests__/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('the icons that the app ships', () => {
  it('are all that the code names: run `npm run icons` after using a new one', () => {
    const names = Object.values(code).flatMap((text) =>
      [...text.matchAll(/['"]mdi:([a-z0-9-]+)['"]/g)].map((match) => match[1]),
    )
    expect(names.length).toBeGreaterThan(50)
    const shipped = { ...bundled.icons, ...bundled.aliases }
    expect(names.filter((name) => !(name in shipped))).toEqual([])
  })
})
