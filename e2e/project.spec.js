import { readFile } from 'node:fs/promises'
import { expect, test } from './fixtures.js'
import { deckKey, libraryLabels } from './locators.js'
import { LABELS } from './project.js'

test('an edited label is still there after a reload', async ({ page }) => {
  await deckKey(page, 19).click()
  await page.getByRole('textbox', { name: 'Label Text' }).fill('Night')
  await page.getByRole('textbox', { name: 'Search icon' }).fill('lamp')
  await page.getByRole('button', { name: 'mdi:lamp-outline' }).click()
  await expect(deckKey(page, 19)).toHaveText('19Night')

  // At once: a change that is not saved yet is saved when the page closes
  await page.reload()

  await expect(deckKey(page, 19)).toHaveText('19Night')
  await deckKey(page, 19).click()
  await expect(page.getByRole('textbox', { name: 'Search icon' })).toHaveValue('mdi:lamp-outline')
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

  page.once('dialog', (dialog) => dialog.accept())
  const choosing = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import' }).click()
  await (await choosing).setFiles(file)

  await expect(libraryLabels(page)).toHaveText(LABELS)
  await expect(deckKey(page, 19)).toHaveText('19Lamp')
})
