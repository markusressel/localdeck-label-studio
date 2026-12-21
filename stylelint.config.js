import { readFileSync } from 'node:fs'

// The palette of src/colors.css, as #rrggbb and as the channels of rgb() and rgba(). Its white and black have no name
const PALETTE = [
  ...readFileSync(new URL('src/colors.css', import.meta.url), 'utf8').matchAll(
    /--(?:slate|emerald|red|amber|blue)-\d+: #(\w{6});/g,
  ),
].map((match) => match[1])
const channels = (hex) =>
  hex
    .match(/../g)
    .map((part) => Number.parseInt(part, 16))
    .join('[, ]+')
const PALETTE_COLOR = new RegExp(
  `#(${PALETTE.join('|')})\\b|rgba?\\((${PALETTE.map(channels).join('|')})\\b`,
  'i',
)

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended', 'stylelint-config-recommended-vue'],
  ignoreFiles: ['dist/**', 'coverage/**', 'site/**', '.claude/**'],
  rules: {
    // Asks for another order of rules even where the more specific selector is meant to win, as in every finding here
    'no-descending-specificity': null,
    'declaration-property-value-disallowed-list': [
      { '/.*/': [PALETTE_COLOR] },
      {
        message:
          'Use the variable of src/colors.css, with color-mix(in srgb, var(--…) 10%, transparent) for a lighter one',
      },
    ],
  },
  overrides: [
    {
      files: ['src/colors.css', 'docs/**/*.css'],
      rules: { 'declaration-property-value-disallowed-list': null },
    },
  ],
}
