import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'coverage/**', 'site/**'] },
  js.configs.recommended,
  // Correctness rules only; formatting is left to the editor
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser }
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'vue/multi-word-component-names': 'off'
    }
  },
  {
    // the scripts of the documentation site; document$ is the page observable of its theme (Zensical)
    files: ['docs/javascripts/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { document$: 'readonly' } }
  },
  {
    files: ['*.config.js'],
    languageOptions: { globals: { ...globals.node } }
  }
]
