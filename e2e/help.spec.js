import { expect, test } from './fixtures.js'

test('the Help menu has the version and a bug report that knows it', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Help' })
  await button.focus()
  await page.keyboard.press('Enter')
  const menu = page.getByRole('menu')
  await expect(menu.getByRole('menuitem', { name: 'Documentation' })).toBeFocused()
  const version = (await menu.getByText(/^Version /).textContent()).replace('Version ', '')
  expect(version).toMatch(/^[0-9a-f]/)

  await page.keyboard.press('ArrowDown')
  const report = menu.getByRole('menuitem', { name: 'Report a bug' })
  await expect(report).toBeFocused()
  const url = new URL(await report.getAttribute('href'))
  expect(url.searchParams.get('version')).toBe(version)
  expect(url.searchParams.get('browser')).toContain('Mozilla')

  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(button).toBeFocused()
})

test('Escape in the Help menu keeps the print view open', async ({ page }) => {
  await page.getByRole('banner').getByRole('button', { name: 'Print' }).click()
  await page.getByRole('button', { name: 'Help' }).click()
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Close Print' })).toBeVisible()
})
