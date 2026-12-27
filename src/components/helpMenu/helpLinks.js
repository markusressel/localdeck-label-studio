const PROJECT = 'https://github.com/markusressel/localdeck-label-studio'

export const APP_VERSION = import.meta.env.VITE_APP_VERSION || 'unknown'

// The documentation is published next to the app, under /docs/ (see .github/workflows/deploy.yml)
export const DOCS_URL = './docs/'
export const RELEASES_URL = `${PROJECT}/releases`
export const IDEA_URL = `${PROJECT}/issues/new?template=idea.yml`

/**
 * The form for a bug on GitHub, with the version and the browser filled in. The names are the ids of the fields in
 * .github/ISSUE_TEMPLATE/bug.yml.
 *
 * @param {string} version
 * @param {string} browser
 */
export const bugReportUrl = (version, browser) =>
  `${PROJECT}/issues/new?${new URLSearchParams({ template: 'bug.yml', version, browser })}`
