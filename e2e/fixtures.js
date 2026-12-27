import { test as base, expect } from '@playwright/test'
import { sampleProject } from './project.js'

const ICONIFY_API = 'https://api.iconify.design'
// What the icon search finds, whatever is searched for
const FOUND_ICONS = ['mdi:lamp', 'mdi:lamp-outline']

// Advice of Firefox about its own scrolling, not a problem of the page
const FIREFOX_SCROLL_NOTICE = 'This site appears to use a scroll-linked positioning effect'

/** The answer of the Iconify API: a drawing for each icon that is asked for, or the names of the found icons. */
const iconifyAnswer = (url) => {
  if (url.pathname === '/search') return { icons: FOUND_ICONS, total: FOUND_ICONS.length }
  const names = url.searchParams.get('icons').split(',')
  return {
    prefix: url.pathname.slice(1).replace('.json', ''),
    width: 24,
    height: 24,
    icons: Object.fromEntries(names.map((name) => [name, { body: '<path d="M4 4h16v16H4z"/>' }])),
  }
}

/**
 * The `test` of all browser tests. The page starts with `project` as its saved project, gets its icons from here
 * instead of the network, and fails the test on any error in the page.
 */
export const test = base.extend({
  // The saved project a test starts with, null for a first visit: test.use({ project }). Text is saved as it is
  project: [sampleProject(), { option: true }],
  // The start of an error message that the page is supposed to log
  expectedError: ['', { option: true }],
  // Whether Iconify answers; if not, the messages in the console about that are no problem
  online: [true, { option: true }],

  storageState: async ({ project, baseURL }, use) => {
    const value = typeof project === 'string' ? project : JSON.stringify(project)
    const localStorage = project ? [{ name: 'localdeck-labels', value }] : []
    await use({ cookies: [], origins: [{ origin: baseURL, localStorage }] })
  },

  page: async ({ page, baseURL, expectedError, online }, use) => {
    const problems = []
    page.on('pageerror', (error) => problems.push(`Error: ${error.message}`))
    page.on('console', (message) => {
      if (expectedError && message.text().startsWith(expectedError)) return
      if (message.text().includes(FIREFOX_SCROLL_NOTICE)) return
      if (!online) return
      if (['error', 'warning'].includes(message.type()))
        problems.push(`Console ${message.type()}: ${message.text()}`)
    })

    // For every tab of the test. The last matching route wins: everything else that leaves the app is a problem
    await page.context().route(
      (url) => url.origin !== baseURL,
      (route) => {
        if (online) problems.push(`Request to the network: ${route.request().url()}`)
        return route.abort()
      },
    )
    await page.context().route(`${ICONIFY_API}/**`, (route) => {
      if (!online) return route.abort()
      return route.fulfill({
        json: iconifyAnswer(new URL(route.request().url())),
        headers: { 'access-control-allow-origin': '*' },
      })
    })

    // The page then uses the fallback font of its style sheet
    await page
      .context()
      .route('https://fonts.googleapis.com/**', (route) =>
        route.fulfill({ contentType: 'text/css', body: '' }),
      )

    await page.goto('/')
    await use(page)
    expect(problems, 'errors, warnings and requests of the page').toEqual([])
  },
})

export { expect }
