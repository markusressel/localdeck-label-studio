import { expect, test } from './fixtures.js'
import { deckKey } from './locators.js'
import { sampleProject } from './project.js'

const project = sampleProject()
project.decks.push({ id: 'attic', name: 'Attic', width: 6, height: 4, slots: {} })
test.use({ project })

test('Tab stays in the dialog, and Escape then closes it', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Rename Deck' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Rename the deck' })
  const field = dialog.getByRole('textbox', { name: 'Rename the deck' })
  await expect(field).toBeFocused()
  expect(await field.evaluate((input) => input.selectionEnd - input.selectionStart)).toBe(4)

  for (const name of ['Cancel', 'Rename']) {
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name })).toBeFocused()
  }
  await page.keyboard.press('Tab')
  await expect(field).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Rename' })).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test('the page behind the dialog is out of reach', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete Deck' }).click()
  const dialog = page.getByRole('dialog', { name: 'Delete the deck?' })
  await expect(dialog.getByRole('button', { name: 'Delete' })).toBeFocused()
  // Screen readers find only the dialog
  await expect(page.getByRole('button', { name: 'Export' })).toHaveCount(0)

  // A click beside the dialog closes it, and doesn't select the label behind it
  const fan = await deckKey(page, 20).boundingBox()
  await page.mouse.click(fan.x + 5, fan.y + 5)
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('textbox', { name: 'Label Text' })).toHaveValue('Lamp')
  await expect(page.getByRole('button', { name: 'Export' })).toHaveCount(1)
})

test('Enter on Cancel cancels', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete Deck' }).click()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Delete Deck' })).toBeEnabled()
})
