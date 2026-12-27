import { expect, test } from './fixtures.js'
import {
  centerOf,
  deckKey,
  dragMouse,
  libraryLabel,
  libraryLabels,
  printSheet,
} from './locators.js'
import { LABELS, sampleProject } from './project.js'

test.describe('first visit', () => {
  test.use({ project: null })

  test('fills the deck with labels', async ({ page }) => {
    await expect(libraryLabels(page)).toHaveCount(24)
    await expect(deckKey(page, 1)).toHaveText(/^1\D+$/)
    await expect(printSheet(page)).not.toBeInViewport()
  })
})

test('a label dragged from the library is added to a key and stays on its other key', async ({
  page,
}) => {
  await libraryLabel(page, 'Lamp').dragTo(deckKey(page, 1))

  await expect(deckKey(page, 1)).toHaveText('1 Lamp')
  await expect(deckKey(page, 19)).toHaveText('19 Lamp')
  await expect(libraryLabels(page)).toHaveText(LABELS)
})

test('a label dragged from a key to a free key moves', async ({ page }) => {
  await deckKey(page, 19).dragTo(deckKey(page, 1))

  await expect(deckKey(page, 1)).toHaveText('1 Lamp')
  await expect(deckKey(page, 19)).toHaveText('19')
})

test('a label dragged from a key to a taken key swaps', async ({ page }) => {
  await deckKey(page, 19).dragTo(deckKey(page, 21))

  await expect(deckKey(page, 21)).toHaveText('21 Lamp')
  await expect(deckKey(page, 19)).toHaveText('19 Door')
})

test('a label dragged onto another one in the library takes its place there', async ({ page }) => {
  await libraryLabel(page, 'Heater').dragTo(libraryLabel(page, 'Fan'))

  await expect(libraryLabels(page)).toHaveText(['Lamp', 'Heater', 'Fan', 'Door', 'Radio'])
  await expect(deckKey(page, 20)).toHaveText('20 Fan')
})

test.describe('with a label on two keys', () => {
  const project = sampleProject()
  project.decks[0].slots[23] = 'lamp'
  test.use({ project })

  test('Delete empties only the selected key', async ({ page }) => {
    await deckKey(page, 19).click()
    await page.keyboard.press('Delete')

    await expect(deckKey(page, 19)).toHaveText('19')
    await expect(deckKey(page, 6)).toHaveText('6 Lamp')
    await expect(libraryLabels(page)).toHaveText(LABELS)
  })
})

test('Ctrl + drag moves the text on the label, not the label', async ({ page }) => {
  const text = deckKey(page, 19).getByText('Lamp')
  const before = await centerOf(text)

  await page.keyboard.down('Control')
  await dragMouse(page, before, { x: before.x + 15, y: before.y - 12 })
  await page.keyboard.up('Control')

  const after = await centerOf(text)
  expect(after.x - before.x).toBeCloseTo(15, 0)
  expect(after.y - before.y).toBeCloseTo(-12, 0)
  await expect(deckKey(page, 19)).toHaveText('19 Lamp')
})

test('the handle below the deck resizes it, and a double-click fits it again', async ({ page }) => {
  const handle = page.getByTitle('Drag to resize, double-click to fit the deck')
  const fitted = await centerOf(handle)

  await dragMouse(page, fitted, { x: fitted.x, y: fitted.y - 90 })
  await expect.poll(async () => (await centerOf(handle)).y).toBeCloseTo(fitted.y - 90, 0)

  await handle.dblclick()
  await expect.poll(async () => (await centerOf(handle)).y).toBeCloseTo(fitted.y, 0)
})

test('a click on an empty key makes a label there, ready to be typed', async ({ page }) => {
  await deckKey(page, 1).click()
  await page.keyboard.type('Cinema')
  await expect(deckKey(page, 1)).toContainText('Cinema')
  await expect(libraryLabel(page, 'Cinema')).toBeInViewport()
})

test('a new label is ready to be typed, and shown in the library', async ({ page }) => {
  await page.getByRole('button', { name: 'New Label' }).click()
  await page.keyboard.type('Cinema')
  await expect(libraryLabel(page, 'Cinema')).toBeInViewport()
})
