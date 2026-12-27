import { readFile } from 'node:fs/promises'
import { expect, test } from './fixtures.js'
import { deckKey, libraryLabels } from './locators.js'
import { LABELS } from './project.js'

test('an edited label is still there after a reload', async ({ page }) => {
  await deckKey(page, 19).click()
  await page.getByRole('textbox', { name: 'Label Text' }).fill('Night')
  await page.getByRole('combobox', { name: 'Search icon' }).fill('lamp')
  await page.getByRole('button', { name: 'mdi:lamp-outline' }).click()
  await expect(deckKey(page, 19)).toHaveText('19 Night')

  // At once: a change that is not saved yet is saved when the page closes
  await page.reload()

  await expect(deckKey(page, 19)).toHaveText('19 Night')
  await deckKey(page, 19).click()
  await expect(page.getByRole('combobox', { name: 'Search icon' })).toHaveValue('mdi:lamp-outline')
})

test('an exported project file brings the project back', async ({ page }, testInfo) => {
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export' }).click()
  const download = await downloading
  const file = testInfo.outputPath(download.suggestedFilename())
  await download.saveAs(file)
  expect(JSON.parse(await readFile(file, 'utf8')).labels.map((label) => label.text)).toEqual(LABELS)

  await deckKey(page, 19).click()
  await page.getByRole('button', { name: 'Delete Label' }).click()
  await expect(libraryLabels(page)).toHaveText(LABELS.slice(1))

  const choosing = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import' }).click()
  await (await choosing).setFiles(file)
  await page.getByRole('button', { name: 'Replace' }).click()

  await expect(libraryLabels(page)).toHaveText(LABELS)
  await expect(deckKey(page, 19)).toHaveText('19 Lamp')
})

test('Undo brings back a deleted label and a replaced project', async ({ page }) => {
  await deckKey(page, 19).click()
  await page.getByRole('button', { name: 'Delete Label' }).dblclick()
  await expect(libraryLabels(page)).toHaveCount(3)
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await expect(libraryLabels(page)).toHaveCount(5)
  await expect(deckKey(page, 19)).toContainText('Lamp')

  const file = { version: 3, labels: [{ id: 'new', text: 'New' }] }
  await page.getByLabel('Project file').setInputFiles({
    name: 'project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(file)),
  })
  await page.getByRole('button', { name: 'Replace' }).click()
  await expect(libraryLabels(page)).toHaveCount(1)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(libraryLabels(page)).toHaveCount(5)
  await page.getByRole('button', { name: 'Redo' }).click()
  await expect(libraryLabels(page)).toHaveCount(1)
})

test('Ctrl+Z in a search takes back the typing, not the project', async ({ page }) => {
  await deckKey(page, 19).click()
  await page.getByRole('button', { name: 'Delete Label' }).click()
  await page.getByLabel('Search labels').fill('Fan')
  await page.keyboard.press('Control+z')
  await expect(page.getByLabel('Search labels')).toHaveValue('')
  await expect(libraryLabels(page)).toHaveCount(4)
})

test('a change in another tab arrives, and nothing is lost', async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto('/')
  await deckKey(other, 19).click()
  await other.getByLabel('Label Text').fill('Light')
  await expect(deckKey(page, 19)).toContainText('Light')
  await expect(page.getByText('Your project was changed in another tab.')).toBeVisible()

  await deckKey(page, 20).click()
  await page.getByLabel('Label Text').fill('Air')
  await expect(deckKey(other, 20)).toContainText('Air')
  await expect(deckKey(other, 19)).toContainText('Light')
})
