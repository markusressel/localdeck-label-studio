import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { formatVersion } from '../../../scripts/app-version.js'
import { bugReportUrl } from '../helpMenu/helpLinks.js'

describe('the version', () => {
  it('is the one of the release, with what came after it', () => {
    expect(formatVersion('1.0.0\n')).toBe('1.0.0')
    expect(formatVersion('1.0.0-3-gabc1234\n')).toBe('1.0.0+3 (abc1234)')
    expect(formatVersion('1.0.0-rc.1-12-g0a1b2c3')).toBe('1.0.0-rc.1+12 (0a1b2c3)')
    expect(formatVersion('abc1234')).toBe('abc1234')
  })
})

describe('the bug report', () => {
  it('fills in fields that the form has', () => {
    const { searchParams } = new URL(bugReportUrl('1.0.0+3 (abc1234)', 'Firefox & more'))
    const { template, ...fields } = Object.fromEntries(searchParams)
    expect(fields).toEqual({ version: '1.0.0+3 (abc1234)', browser: 'Firefox & more' })
    const form = readFileSync(`.github/ISSUE_TEMPLATE/${template}`, 'utf8')
    for (const id of Object.keys(fields)) expect(form).toContain(`id: ${id}\n`)
  })
})
