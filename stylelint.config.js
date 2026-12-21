/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended', 'stylelint-config-recommended-vue'],
  ignoreFiles: ['dist/**', 'coverage/**', 'site/**', '.claude/**'],
  rules: {
    // Asks for another order of rules even where the more specific selector is meant to win, as in every finding here
    'no-descending-specificity': null
  }
}
