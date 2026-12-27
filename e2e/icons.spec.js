import { expect, test } from './fixtures.js'
import { deckKey } from './locators.js'
import { sampleProject } from './project.js'

const DRAWING = { body: '<path d="M2 2h20v20H2z"/>', width: 24, height: 24 }
// The first label has a drawing of its icon in the project, the second one has none
const project = { ...sampleProject(), version: 4, icons: { 'test:saved': DRAWING } }
project.labels[0].icon = 'test:saved'
project.labels[1].icon = 'test:gone'

const iconOn = (key) => key.locator('.label-insert path')

test.describe('without Iconify', () => {
  test.use({ project, online: false })

  test('the icons of the app and of the project are there, and the print view names a missing one', async ({
    page,
  }) => {
    const print = page.getByRole('button', { name: 'Print', exact: true })
    await expect(print.locator('path')).toBeAttached()
    await expect(iconOn(deckKey(page, 19))).toHaveAttribute('d', 'M2 2h20v20H2z')
    await expect(iconOn(deckKey(page, 20))).toHaveCount(0)

    await print.click()
    await expect(page.getByText('Icons are missing on the print: test:gone')).toBeVisible()
  })

  test('the icon search says that it fails', async ({ page }) => {
    await deckKey(page, 19).click()
    await page.getByLabel('Search icon').fill('zebra')
    await expect(page.getByText("The icon search can't be reached.")).toBeVisible()
  })
})

test('a chosen icon is saved with its drawing', async ({ page }) => {
  await deckKey(page, 19).click()
  await page.getByLabel('Search icon').fill('zebra')
  await page.getByRole('button', { name: 'mdi:lamp', exact: true }).click()
  const saved = () =>
    page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('localdeck-labels')).icons))
  await expect.poll(saved).toContain('mdi:lamp')
})
