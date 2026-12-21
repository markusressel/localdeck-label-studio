const TESTS = '/__tests__/'

/**
 * The architecture of src/: components use composables, composables use utils, never the other way round.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
  forbidden: [
    {
      name: 'no-circular',
      comment:
        'Modules that import each other can only be understood together, and may see each other half loaded.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'utils-are-pure-helpers',
      comment: 'src/utils holds helpers without state and UI.',
      severity: 'error',
      from: { path: '^src/utils/' },
      to: { path: '^src/(composables|components|App\\.vue|main\\.js)' },
    },
    {
      name: 'composables-do-not-use-components',
      comment: 'The state must work without the UI that shows it.',
      severity: 'error',
      from: { path: '^src/composables/' },
      to: { path: '^src/(components|App\\.vue|main\\.js)' },
    },
    {
      name: 'no-tests-in-production-code',
      severity: 'error',
      from: { pathNot: TESTS },
      to: { path: TESTS },
    },
    {
      name: 'no-dev-dependencies-in-production-code',
      comment: 'What the app imports belongs into "dependencies" of package.json.',
      severity: 'error',
      from: { path: '^src/', pathNot: TESTS },
      to: { dependencyTypes: ['npm-dev', 'npm-no-pkg', 'npm-unknown'] },
    },
    {
      name: 'not-resolvable',
      comment: 'The imported file or package does not exist.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'browser', 'default'],
      extensions: ['.js', '.vue'],
    },
  },
}
