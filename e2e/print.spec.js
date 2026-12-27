import { expect, test } from './fixtures.js'
import { centerOf, dragMouse, printViewSettled, printedLabels, sheetPlaces } from './locators.js'
import { fullDeckProject, sampleProject } from './project.js'

const PX_PER_MM = 96 / 25.4
const PT_PER_MM = 72 / 25.4

test.beforeEach(async ({ page }) => {
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Print Settings' })).toBeVisible()
  await printViewSettled(page)
})

test('the ticked labels are on the sheet', async ({ page }) => {
  await expect(printedLabels(page)).toHaveText(['Lamp', 'Fan', 'Door'])

  await page.getByRole('checkbox', { name: 'Fan' }).click()
  await page.getByRole('checkbox', { name: 'Radio' }).click()

  // Radio takes the place that Fan left
  await expect(printedLabels(page)).toHaveText(['Lamp', 'Radio', 'Door'])
})

test('a label dragged on the sheet moves, or swaps with the label there', async ({ page }) => {
  const places = sheetPlaces(page)

  await places.nth(0).dragTo(places.nth(5))
  await expect(places.nth(0)).toHaveText('')
  await expect(places.nth(5)).toHaveText('Lamp')

  await places.nth(5).dragTo(places.nth(2))
  await expect(places.nth(5)).toHaveText('Door')
  await expect(places.nth(2)).toHaveText('Lamp')
})

test('labels selected with a box move together', async ({ page }) => {
  const places = sheetPlaces(page)
  // A row has 14 places. From the free place below Fan to Lamp, the box touches the first two labels
  const [belowFan, lamp] = [await centerOf(places.nth(15)), await centerOf(places.nth(0))]
  await dragMouse(page, belowFan, lamp)

  await places.nth(0).dragTo(places.nth(30))

  await expect(places.nth(30)).toHaveText('Lamp')
  await expect(places.nth(31)).toHaveText('Fan')
  await expect(places.nth(0)).toHaveText('')
  await expect(places.nth(1)).toHaveText('')
  await expect(places.nth(2)).toHaveText('Door')
})

test('in print, the labels have their real size and the app around the sheet is gone', async ({
  page,
}) => {
  await page.emulateMedia({ media: 'print' })

  await expect(page.getByRole('heading', { name: 'LocalDeck Label Studio' })).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Print Settings' })).toBeHidden()
  // The sheet has a margin of 5 mm
  for (const [index, x] of [5, 19, 33].entries()) {
    const label = printedLabels(page).nth(index)
    await expect(label).toBeVisible()
    const box = await label.boundingBox()
    expect(box.width / PX_PER_MM).toBeCloseTo(14, 1)
    expect(box.height / PX_PER_MM).toBeCloseTo(14, 1)
    expect(box.x / PX_PER_MM).toBeCloseTo(x, 1)
    expect(box.y / PX_PER_MM).toBeCloseTo(5, 1)
  }
})

/** The size of each page of a PDF in mm. */
const pageSizes = (pdf) =>
  [...pdf.toString('latin1').matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((match) => [
    Math.round(match[1] / PT_PER_MM),
    Math.round(match[2] / PT_PER_MM),
  ])

// Tests with page.pdf(), which works only in Chromium: playwright.config.js leaves them out elsewhere
const PDF = { tag: '@pdf' }

const SHEETS = [
  { name: 'A4', settings: { printFormat: 'A4' }, size: [210, 297] },
  { name: 'A4 landscape', settings: { printFormat: 'A4-L' }, size: [297, 210] },
  { name: 'Letter', settings: { printFormat: 'Letter' }, size: [216, 279] },
  { name: 'A4 with a top margin', settings: { printOffsetY: 17 }, size: [210, 297] },
]

for (const { name, settings, size } of SHEETS) {
  test.describe(name, () => {
    test.use({ project: fullDeckProject(settings) })

    test(`prints one page: ${name}`, PDF, async ({ page }) => {
      await expect(printedLabels(page)).toHaveCount(24)
      expect(pageSizes(await page.pdf({ preferCSSPageSize: true }))).toEqual([size])
    })
  })
}

test.describe('more labels than fit', () => {
  test.use({ project: fullDeckProject({ width: 60, height: 60, printOffsetY: 10 }) })

  test('a sheet that is overfull still prints one page', PDF, async ({ page }) => {
    await expect(printedLabels(page)).toHaveCount(12)
    await expect(page.getByText("12 ticked labels don't fit on the sheet")).toBeVisible()
    expect(pageSizes(await page.pdf({ preferCSSPageSize: true }))).toEqual([[210, 297]])
  })
})

test.describe('labels with emoji short codes', () => {
  const texts = [':fire:', 'Sauna :hotsprings:', 'Mode :no_such_emoji:']
  test.use({
    project: {
      ...sampleProject(),
      decks: [{ id: 'hall', name: 'Hall', width: 6, height: 4, slots: { 0: '0', 1: '1', 2: '2' } }],
      labels: texts.map((text, i) => ({ id: String(i), text, icon: i === 0 ? ':rocket:' : '' })),
    },
  })

  test('are on the sheet as emoji right after loading', async ({ page }) => {
    await page.emulateMedia({ media: 'print' })
    // Read once, without waiting for a text that would change later
    const shown = await printedLabels(page).evaluateAll((labels) =>
      labels.map((label) => label.textContent.replace(/\s+/g, ' ').trim()),
    )
    expect(shown).toEqual(['🚀🔥', 'Sauna ♨️', 'Mode :no_such_emoji:'])
  })
})
