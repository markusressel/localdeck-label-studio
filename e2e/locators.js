// Where things are on the page. The keys, the entries of the library and the places on the sheet have no role or name
// of their own yet, so their classes are used, only here; the tests find everything else by role, label or title.

/** The key of the deck with this printed number. */
export const deckKey = (page, number) =>
  page.locator('.device-slot').filter({ has: page.getByText(String(number), { exact: true }) })

/** All labels of the library, in their order. */
export const libraryLabels = (page) => page.locator('.grid-item-wrapper')

export const libraryLabel = (page, text) =>
  libraryLabels(page).filter({ has: page.getByText(text, { exact: true }) })

export const printSheet = (page) => page.getByRole('region', { name: 'Print sheet' })

/** All places on the sheet, row by row. */
export const sheetPlaces = (page) => printSheet(page).locator('.print-grid-slot')

/** The labels on the sheet, as they are printed: without the keycap. */
export const printedLabels = (page) => printSheet(page).locator('.label-insert')

/** The middle of an element. The trial waits until the element has stopped moving. */
export const centerOf = async (locator) => {
  await locator.hover({ trial: true })
  const { x, y, width, height } = await locator.boundingBox()
  return { x: x + width / 2, y: y + height / 2 }
}

/** Drags with the mouse, step by step, for what is no drag and drop of the browser. */
export const dragMouse = async (page, from, to) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
}

/** Waits until the print view has slid in, and the frame after it, in which the sheet is centered. */
export const printViewSettled = (page) =>
  page.locator('#print-area').evaluate(async (area) => {
    await Promise.all(area.getAnimations().map((animation) => animation.finished))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
