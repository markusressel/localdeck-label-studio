import { expect, test } from './fixtures.js'
import { printViewSettled } from './locators.js'

// They are folded while a label is edited
const openProjectSettings = (page) => page.getByRole('button', { name: 'Project Settings' }).click()

const option = (page, name) => page.getByRole('option', { name, exact: true })

test('a list is used with the keyboard and gives the focus back', async ({ page }) => {
  await openProjectSettings(page)
  const material = page.getByRole('combobox', { name: 'Material' })
  const list = page.getByRole('listbox')
  await expect(material).toHaveText('Transparent Film')
  await material.focus()

  await page.keyboard.press('ArrowDown')
  await expect(option(page, 'Transparent Film')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(option(page, 'Transparent Film')).not.toBeFocused()
  const chosen = await page.locator(':focus').textContent()
  await page.keyboard.press('Enter')
  await expect(material).toHaveText(chosen)
  await expect(material).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(option(page, chosen)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(list).toBeHidden()
  await expect(material).toBeFocused()

  // Tab leaves an open list, too
  await page.keyboard.press('Enter')
  await expect(option(page, chosen)).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(list).toBeHidden()
  await expect(page.getByRole('button', { name: 'Dark on clear' })).toBeFocused()

  // The first letters choose, also while the list is closed
  await material.focus()
  await page.keyboard.type('thick')
  await expect(material).toHaveText('Thick Paper')
})

test('one click closes a list and does its work beside it', async ({ page }) => {
  await openProjectSettings(page)
  await page.getByRole('combobox', { name: 'Material' }).click()
  await expect(page.getByRole('listbox')).toBeVisible()
  // The rest of the page is hidden from screen readers now, so it can't be found by role
  await page.getByTitle('Forces complex/multi-colored icons into a flat shape').click()

  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(
    page.getByRole('switch', { name: 'Flatten icons to solid silhouette' }),
  ).toBeChecked()

  await page.getByRole('combobox', { name: 'Material' }).click()
  const { x, y } = await page.locator('.effect-select').boundingBox()
  await page.mouse.click(x + 20, y + 10)
  await expect(option(page, 'Rainbow')).toBeVisible()
  await expect(page.getByRole('listbox')).toHaveCount(1)
})

test('a list in the print view lies above it, and is not printed', async ({ page }) => {
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  await printViewSettled(page)
  const format = page.getByRole('combobox', { name: 'Paper Format' })
  await format.click()
  // A click finds the option only when nothing covers it
  await option(page, 'US Letter').click({ trial: true })

  await page.emulateMedia({ media: 'print' })
  await expect(option(page, 'US Letter')).toBeHidden()
  await page.emulateMedia({ media: null })

  await option(page, 'US Letter').click()
  await expect(format).toHaveText('US Letter')
})

test('a slider follows the mouse, also outside of it, and then the keys', async ({ page }) => {
  const brightness = page.getByRole('slider', { name: 'Global Brightness' })
  const bar = page.getByTitle('Global Brightness')
  const { x, y, width, height } = await bar.boundingBox()

  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  // The mouse moves in whole pixels, which are more than 1 % of the bar
  await expect(brightness).toHaveAttribute('aria-valuenow', /^(49|50|51)$/)
  await page.mouse.move(x + width + 60, y + height + 80, { steps: 4 })
  await expect(brightness).toHaveAttribute('aria-valuenow', '100')
  await page.mouse.up()
  await page.mouse.move(x, y)
  await expect(brightness).toHaveAttribute('aria-valuenow', '100')

  await expect(brightness).toBeFocused()
  await page.keyboard.press('PageDown')
  await page.keyboard.press('ArrowLeft')
  await expect(bar).toHaveText('89%')
  await page.keyboard.press('Shift+ArrowLeft')
  await expect(bar).toHaveText('79%')
  await page.keyboard.press('Home')
  await expect(bar).toHaveText('0%')
})
