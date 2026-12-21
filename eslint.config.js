import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'
import sonarjs from 'eslint-plugin-sonarjs'
import globals from 'globals'

export default [
  // .claude holds the worktrees of coding agents: other checkouts of this project
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  { ignores: ['dist/**', 'coverage/**', 'site/**', '.claude/**'] },
  js.configs.recommended,
  sonarjs.configs.recommended,
  // Correctness rules only; formatting is left to the editor
  ...pluginVue.configs['flat/essential'],
  ...pluginVueA11y.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser }
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }]
    }
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/comment-directive': ['error', { reportUnusedDisableDirectives: true }],
      // Rules beyond "essential" that find bugs, not style
      'vue/eqeqeq': 'error',
      'vue/html-button-has-type': 'error',
      'vue/no-constant-condition': 'error',
      'vue/no-duplicate-attr-inheritance': 'error',
      'vue/no-loss-of-precision': 'error',
      'vue/no-potential-component-option-typo': 'error',
      'vue/no-ref-object-reactivity-loss': 'error',
      'vue/no-required-prop-with-default': 'error',
      'vue/no-setup-props-reactivity-loss': 'error',
      'vue/no-template-shadow': 'error',
      // rel="noopener" is enough: the referrer is no secret
      'vue/no-template-target-blank': ['error', { allowReferrer: true }],
      'vue/no-undef-components': 'error',
      'vue/no-undef-directives': 'error',
      'vue/no-undef-properties': 'error',
      'vue/no-unused-emit-declarations': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-unused-refs': 'error',
      'vue/no-use-v-else-with-v-for': 'error',
      'vue/no-v-html': 'error',
      'vue/require-explicit-emits': 'error',
      'vue/require-prop-types': 'error',
      'vue/v-if-else-key': 'error',
      // Deprecated, and it wants every label both around its field and linked by id
      'vuejs-accessibility/label-has-for': 'off',
      // These two hand their aria-label on to the field inside them, so it is checked where they are used
      'vuejs-accessibility/form-control-has-label': ['error', { controlComponents: ['CustomInput', 'NumberStepper'] }]
    }
  },
  {
    files: ['**/__tests__/**'],
    rules: {
      // Tests compare values that are stored and loaded again, not calculated ones
      'sonarjs/no-floating-point-equality': 'off'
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
