import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'
import vitest from '@vitest/eslint-plugin'
import playwright from 'eslint-plugin-playwright'
import sonarjs from 'eslint-plugin-sonarjs'
import skipFormatting from 'eslint-config-prettier/flat'
import globals from 'globals'

export default [
  // .claude holds the worktrees of coding agents: other checkouts of this project
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'site/**',
      'test-results/**',
      'playwright-report/**',
      '.claude/**',
    ],
  },
  js.configs.recommended,
  sonarjs.configs.recommended,
  // Every rule of the official style guide; the ones about layout are switched off again: that is Prettier's work
  ...pluginVue.configs['flat/recommended'],
  skipFormatting,
  ...pluginVueA11y.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
    },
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
      // These get their name from where they are used. CustomCheckbox has its text as its name
      'vuejs-accessibility/form-control-has-label': [
        'error',
        {
          controlComponents: [
            'CustomInput',
            'NumberStepper',
            'CustomSelect',
            'CustomSlider',
            'CustomSwitch',
            'ColorPicker',
          ],
        },
      ],
    },
  },
  {
    // The style of the app's code. What no rule can decide is in "Vue style and architecture" of AGENTS.md
    files: ['src/**/*.{js,vue}'],
    ignores: ['**/__tests__/**'],
    rules: {
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
      // ConfirmDialog.vue and AlertBox.vue look like the app and don't block it
      'no-alert': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'vue',
              importNames: ['reactive'],
              message:
                'Use ref(): it can be replaced as a whole and passed on without losing reactivity.',
            },
          ],
          patterns: [{ regex: '^\\.{1,2}/(.*/)?[^./]+$', message: 'Write the file extension.' }],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.name="defineEmits"] Literal[value=/^update:/]',
          message: 'Use defineModel() for a v-model.',
        },
        {
          selector: 'MemberExpression[property.name="$el"]',
          message:
            'Let the component expose what its parent needs with defineExpose(): $el breaks when its root changes.',
        },
        {
          selector:
            'CallExpression[callee.object.name="document"][callee.property.name=/^(getElement|querySelector)/]',
          message: 'Use a template ref (useTemplateRef).',
        },
        {
          selector: 'Literal[regex.pattern=/u\\{?(1F|2[67])/i]',
          message:
            'Ranges miss emoji such as ▶️: use /\\p{Extended_Pictographic}/u, or isEmoji() of utils/emojiUtils.js.',
        },
      ],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'max-lines': 'off',
      // A ratchet just above the longest block: lower it whenever that one shrinks.
      // Target: 150 for each
      'vue/max-lines-per-block': [
        'error',
        { template: 170, script: 150, style: 220, skipBlankLines: true },
      ],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/component-name-in-template-casing': [
        'error',
        'PascalCase',
        { registeredComponentsOnly: false },
      ],
      'vue/custom-event-name-casing': 'error',
      'vue/define-macros-order': [
        'error',
        {
          order: ['defineOptions', 'defineModel', 'defineProps', 'defineEmits', 'defineSlots'],
        },
      ],
      'vue/define-props-destructuring': 'error',
      'vue/enforce-style-attribute': ['error', { allow: ['scoped'] }],
      'vue/no-empty-component-block': 'error',
      'vue/no-import-compiler-macros': 'error',
      'vue/no-literals-in-template': 'error',
      'vue/no-multiple-objects-in-class': 'error',
      'vue/no-negated-v-if-condition': 'error',
      'vue/no-props-shadow': 'error',
      'vue/no-restricted-class': ['error', 'iconify'],
      'vue/no-restricted-syntax': [
        'error',
        { selector: 'VElement[rawName="select"]', message: 'Use CustomSelect.' },
        { selector: 'VElement[rawName="textarea"]', message: 'Use CustomInput with multiline.' },
        {
          selector:
            'VElement[rawName="input"]:not(:has(VAttribute[key.name="type"][value.value="file"]))',
          message:
            'Use CustomInput, NumberStepper, CustomSlider, CustomCheckbox, CustomSwitch or ColorPicker.',
        },
      ],
      'vue/no-static-inline-styles': 'error',
      'vue/no-useless-mustaches': 'error',
      'vue/no-useless-v-bind': 'error',
      'vue/prefer-separate-static-class': 'error',
      'vue/prefer-true-attribute-shorthand': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/prefer-v-model': 'error',
    },
  },
  {
    // The shared form controls are what wraps the native ones
    files: ['src/components/{CustomInput,NumberStepper,ColorPicker}.vue'],
    rules: { 'vue/no-restricted-syntax': 'off' },
  },
  {
    // App.vue styles the frame of the page
    files: ['src/App.vue'],
    rules: { 'vue/enforce-style-attribute': 'off' },
  },
  {
    files: ['**/__tests__/**'],
    ...vitest.configs.recommended,
  },
  {
    files: ['**/__tests__/**'],
    rules: {
      // Tests compare values that are stored and loaded again, not calculated ones
      'sonarjs/no-floating-point-equality': 'off',
    },
  },
  {
    // Finds a missing await, which makes a browser test pass without checking anything
    files: ['e2e/**'],
    ...playwright.configs['flat/recommended'],
  },
  {
    // Doesn't know expect.poll(); playwright/expect-expect does the same and knows it
    files: ['e2e/**'],
    rules: { 'sonarjs/assertions-in-tests': 'off' },
  },
  {
    // the scripts of the documentation site; document$ is the page observable of its theme (Zensical)
    files: ['docs/javascripts/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { document$: 'readonly' } },
  },
  {
    files: ['*.config.js', 'e2e/**', 'scripts/**'],
    languageOptions: { globals: { ...globals.node } },
  },
]
