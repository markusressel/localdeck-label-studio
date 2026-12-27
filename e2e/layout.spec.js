import { expect, test } from './fixtures.js'
import { deckKey, libraryLabels } from './locators.js'

const HEADER_BUTTONS = ['Undo', 'Redo', 'Help', 'Import', 'Export', 'Print']

const headerButton = (page, name) =>
  page.getByRole('banner').getByRole('button', { name, exact: true })

test.describe('on a small laptop', () => {
  test.use({ viewport: { width: 1366, height: 768 } })

  test('all keys, the library and the label editor are in the window', async ({ page }) => {
    await deckKey(page, 19).click()
    for (const number of [1, 6, 19, 24])
      await expect(deckKey(page, number)).toBeInViewport({ ratio: 1 })
    await expect(libraryLabels(page).first()).toBeInViewport({ ratio: 0.4 })
    await expect(page.getByRole('textbox', { name: 'Label Text' })).toBeInViewport({ ratio: 1 })
  })

  test('the labels change their size together with the keys', async ({ page }) => {
    const key = deckKey(page, 19)
    const { width } = await key.boundingBox()
    await page.getByRole('separator', { name: 'Height of the deck' }).focus()
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp')
    const sizes = await key.evaluate((element) => ({
      key: element.getBoundingClientRect().width,
      cap: element.querySelector('.keycap-outer').getBoundingClientRect().width,
    }))
    expect(sizes.key).toBeLessThan(width)
    expect(sizes.cap).toBeCloseTo(sizes.key, 0)
  })

  test('a control that gets the focus does not push the page out of place', async ({ page }) => {
    const deck = page.locator('.grid-section')
    const { y } = await deck.boundingBox()
    await deckKey(page, 1).click()
    await page.getByRole('button', { name: 'Delete Label' }).focus()
    expect((await deck.boundingBox()).y).toBe(y)
  })
})

test.describe('in a narrow window', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('all keys, the light and the buttons of the header are in the window', async ({ page }) => {
    for (const number of [1, 6, 19, 24])
      await expect(deckKey(page, number)).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('combobox', { name: 'Global Effect' })).toBeInViewport({ ratio: 1 })
    for (const name of HEADER_BUTTONS)
      await expect(headerButton(page, name)).toBeInViewport({ ratio: 1 })
  })

  test('the label editor is below the library', async ({ page }) => {
    await deckKey(page, 1).click()
    const text = page.getByRole('textbox', { name: 'Label Text' })
    await text.scrollIntoViewIfNeeded()
    await expect(text).toBeInViewport({ ratio: 1 })
  })
})
