import { expect, test } from './fixtures.js'
import { deckKey, libraryLabel, libraryLabels, printViewSettled } from './locators.js'

const press = async (page, ...keys) => {
  for (const key of keys) await page.keyboard.press(key)
}

test('the deck and the library are one stop of Tab each, and the arrows move in them', async ({
  page,
}) => {
  await deckKey(page, 19).focus()
  await press(page, 'ArrowRight', 'ArrowDown')
  await expect(deckKey(page, 14)).toBeFocused()
  await press(page, 'End')
  await expect(deckKey(page, 6)).toBeFocused()
  await press(page, 'ArrowDown', 'ArrowRight')
  await expect(deckKey(page, 6)).toBeFocused()
  await press(page, 'ArrowUp', 'Tab')
  await expect(page.getByRole('separator', { name: 'Height of the deck' })).toBeFocused()
  await press(page, 'Shift+Tab')
  await expect(deckKey(page, 12)).toBeFocused()

  await libraryLabels(page).first().focus()
  await press(page, 'ArrowRight')
  await expect(libraryLabels(page).nth(1)).toBeFocused()
})

test('a label goes onto keys without the mouse', async ({ page }) => {
  await libraryLabel(page, 'Lamp').focus()
  await press(page, 'Control+c')
  await deckKey(page, 1).focus()
  await press(page, 'Control+v', 'ArrowRight', 'Control+v')
  await expect(deckKey(page, 1)).toHaveAccessibleName('Key 1: Lamp')
  await expect(deckKey(page, 2)).toHaveAccessibleName('Key 2: Lamp')
  await expect(page.getByText('Lamp is on key 2')).toHaveCount(1)
  await expect(deckKey(page, 19)).toHaveAccessibleName('Key 19: Lamp')

  // A cut label leaves its key, and swaps with the label of the other key
  await deckKey(page, 20).focus()
  await press(page, 'Control+x', 'ArrowLeft', 'Control+v')
  await expect(deckKey(page, 19)).toHaveAccessibleName('Key 19: Fan')
  await expect(deckKey(page, 20)).toHaveAccessibleName('Key 20: Lamp')

  await press(page, 'Delete')
  await expect(deckKey(page, 19)).toHaveAccessibleName('Key 19: empty')
  await expect(libraryLabel(page, 'Fan')).toHaveCount(1)
})

test('Enter makes and selects labels, and F2 goes into the text', async ({ page }) => {
  const text = page.getByRole('textbox', { name: 'Label Text' })
  await deckKey(page, 1).focus()
  await press(page, 'Enter')
  await expect(text).toBeFocused()
  await page.keyboard.type('Desk')
  await expect(deckKey(page, 1)).toHaveAccessibleName('Key 1: Desk')

  await deckKey(page, 19).focus()
  await press(page, 'Space')
  await expect(deckKey(page, 19)).toHaveAttribute('aria-pressed', 'true')
  await expect(deckKey(page, 19)).toBeFocused()
  await press(page, 'F2')
  await expect(text).toBeFocused()
  await page.keyboard.type('Light')
  await expect(deckKey(page, 19)).toHaveAccessibleName('Key 19: Light')
})

test('Escape closes the print view, but first what is open in it', async ({ page }) => {
  const printButton = page.getByRole('banner').getByRole('button', { name: /Print$/ })
  await deckKey(page, 19).focus()
  await printButton.click()
  await printViewSettled(page)
  // The page behind it can't get the focus: Tab goes from the button into the print view
  await deckKey(page, 19).evaluate((key) => key.focus())
  await expect(printButton).toBeFocused()
  await press(page, 'Tab')
  await expect(page.locator('#print-area :focus')).toHaveCount(1)

  await page.getByRole('combobox', { name: 'Paper Format' }).click()
  await expect(page.getByRole('listbox')).toBeVisible()
  await press(page, 'Escape')
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(printButton).toHaveText('Close Print')

  await press(page, 'Escape')
  await expect(printButton).toHaveText('Print')
  await expect(printButton).toBeFocused()
  await expect(deckKey(page, 19)).toBeVisible()
})
