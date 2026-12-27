// The version that the app shows, from the tag of the newest release. Used by vite.config.js.
import { execFileSync } from 'node:child_process'

/**
 * `1.0.0` for a release, `1.0.0+3 (abc1234)` for the third commit after it, and only the commit without any tag.
 *
 * @param {string} described - what `git describe --tags --always` prints
 */
export const formatVersion = (described) =>
  described.trim().replace(/-(\d+)-g([0-9a-f]+)$/, '+$1 ($2)')

export const appVersion = () => {
  try {
    // Runs only in a build, with the git of the developer or of CI
    // eslint-disable-next-line sonarjs/no-os-command-from-path
    const described = execFileSync('git', ['describe', '--tags', '--always'], { encoding: 'utf8' })
    return formatVersion(described)
  } catch (error) {
    console.warn(`The version of the app is unknown, as git can't tell it: ${error.message}`)
    return 'unknown'
  }
}
