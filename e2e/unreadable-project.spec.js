import { readFile } from 'node:fs/promises'
import { expect, test } from './fixtures.js'
import { deckKey, libraryLabels } from './locators.js'
import { LABELS, sampleProject } from './project.js'

const DAMAGED = JSON.stringify(sampleProject()).slice(0, -20)
test.use({ project: DAMAGED, expectedError: 'Failed to' })

const question = (page) => page.getByRole('dialog', { name: "Your saved project can't be read" })
const savedText = (page) => page.evaluate(() => localStorage.getItem('localdeck-labels'))

test('the damaged project is still there after a reload', async ({ page }) => {
  await expect(question(page).getByRole('button', { name: 'Import a backup' })).toBeFocused()
  await page.keyboard.press('Escape')
  await page.mouse.click(5, 5)
  await expect(question(page)).toBeVisible()

  await page.reload()
  await expect(question(page)).toBeVisible()
  expect(await savedText(page)).toBe(DAMAGED)
})

test('the damaged data is downloaded, and a backup takes its place', async ({ page }, testInfo) => {
  const downloading = page.waitForEvent('download')
  await question(page).getByRole('button', { name: 'Download the damaged data' }).click()
  const file = testInfo.outputPath('damaged.json')
  await (await downloading).saveAs(file)
  expect(await readFile(file, 'utf8')).toBe(DAMAGED)

  const choose = async (buffer) => {
    const choosing = page.waitForEvent('filechooser')
    await question(page).getByRole('button', { name: 'Import a backup' }).click()
    await (await choosing).setFiles({ name: 'backup.json', mimeType: 'application/json', buffer })
  }
  await choose(Buffer.from(DAMAGED))
  await expect(question(page).getByRole('alert')).toContainText('This file holds no project.')

  await choose(Buffer.from(JSON.stringify(sampleProject())))
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(libraryLabels(page)).toHaveText(LABELS)
  await expect(deckKey(page, 19)).toHaveText('19 Lamp')
})

test('a new project replaces the damaged one after a second question', async ({ page }) => {
  await question(page).getByRole('button', { name: 'Start a new project' }).click()
  const confirmation = page.getByRole('dialog', { name: 'Delete the damaged project?' })
  await confirmation.getByRole('button', { name: 'Cancel' }).click()
  await question(page).getByRole('button', { name: 'Start a new project' }).click()
  await confirmation.getByRole('button', { name: 'Delete and start new' }).click()

  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(libraryLabels(page)).toHaveCount(24)
  await page.reload()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(libraryLabels(page)).toHaveCount(24)
})
