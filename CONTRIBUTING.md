# Contributing

Bug reports, ideas and pull requests are welcome. This page covers running the project locally and how it
is built; contributor and AI-agent guidelines for the code itself are in [AGENTS.md](AGENTS.md).

## Running locally

Requires [Node.js](https://nodejs.org/) 22.22.2 or newer; CI uses the version in `.nvmrc`.

```sh
npm install
npm run dev
```

Then open http://localhost:5184.

If you use [just](https://github.com/casey/just), the same tasks are available as recipes (`just --list`).

## Tasks

| Task | npm | just |
|---|---|---|
| Dev server with hot reload | `npm run dev` | `just dev` |
| Production build (to `dist/`) | `npm run build` | `just build` |
| Preview the production build | `npm run preview` | |
| Format the code (Prettier) | `npm run format` | `just format` |
| Check the format, and all static analysis of the code (the six tasks below) | `npm run check` | `just check` |
| Lint JavaScript and Vue (ESLint) | `npm run lint` | `just lint` |
| Lint CSS (stylelint) | `npm run lint:css` | `just lint-css` |
| Check types (vue-tsc) | `npm run type-check` | `just typecheck` |
| Find unused files, exports and dependencies (knip) | `npm run unused` | `just unused` |
| Check the import rules (dependency-cruiser) | `npm run architecture` | `just architecture` |
| Find copied code (jscpd) | `npm run duplicates` | `just duplicates` |
| Lint the GitHub workflows (actionlint, zizmor) | | `just lint-workflows` |
| Ship the icons that the code names (after using a new one) | `npm run icons` | |
| Unit tests | `npm test` | `just test` (in watch mode) |
| Browser tests of the production build (Playwright) | `npm run test:e2e` | `just test-e2e` |
| Coverage report | `npm run test:coverage` | `just coverage` |
| Build the documentation (strict) | | `just docs` |
| Preview the documentation on http://localhost:8001 | | `just docs-serve` |

The documentation tasks and `just lint-workflows` need [uv](https://docs.astral.sh/uv/) (it runs
[Zensical](https://zensical.org) and the workflow linters).
How to write the documentation is in [Writing the documentation](docs/development/writing-docs.md).

Tech stack: Vue 3, Vite, plain JavaScript and CSS, Reka UI, Iconify, Vitest, Playwright, ESLint and Prettier.

The code is plain JavaScript, but `vue-tsc` checks its types in strict mode: they come from the JSDoc comments and the
props of the components, and `src/types.js` holds the shapes that several files share, such as a label or a deck. The import rules are in `.dependency-cruiser.js`: components may use composables, and composables may use
`src/utils`, but never the other way round.

Prettier formats the code with the options of the official Vue template, create-vue; `npm run format` does it before a
commit, or your editor on saving. The commit that reformatted
all files is in `.git-blame-ignore-revs`: `git config blame.ignoreRevsFile .git-blame-ignore-revs` makes `git blame` skip it.
The style of the code is enforced by ESLint and stylelint where a rule can decide it (`npm run lint:fix` corrects much of
it); the rest is in "Vue style and architecture" of [AGENTS.md](AGENTS.md). The limits on the length of a file or block are
just above today's longest: when you make that one shorter, lower the limit.

The layout of the project is in [AGENTS.md](AGENTS.md), and how the parts work together in
[Development](docs/development/index.md).

The build uses relative asset paths (`base: './'`), so `dist/` can be hosted as-is on GitHub Pages or any
static file host.

Run `npm run check`, `npm test` and `npm run test:e2e` before committing: Vite builds code with undefined names without
complaint, so only the checks catch them. Fix a finding rather than switching off its rule. Where a rule is wrong,
switch it off for that line and say why in the comment.

### Browser tests

The tests in `e2e/` cover what the unit tests can't see, because jsdom has no layout, no real drag and drop and no
printing: dragging labels, saving and loading, and the size and pages of the print. They run in Chromium and Firefox,
which must be installed once: `npx playwright install --only-shell chromium firefox`. Playwright can print to a PDF only in
Chromium, so the tests of the printed pages (tag `@pdf`) don't run in Firefox. To watch a test, run
`npx playwright test --headed --project firefox` (or `--project chromium`, which needs the full browser:
`npx playwright install chromium`).

- The tests don't use the network: `e2e/fixtures.js` answers the Iconify API, and fails a test on any other request, and on
  every error or warning in the console.
- A test starts with the project of `e2e/project.js`; `test.use({ project })` gives it another one.
- Find things by role, label or title. `e2e/locators.js` holds the few that have none.
- A test that only fails now and then is a bug: there are no retries.

## CI and deployment

- `.github/workflows/ci.yml` lints, tests (with coverage) and builds every push to `main` and every pull request, and
  builds the documentation strictly. Its job "Browser tests" runs the tests in `e2e/` and keeps the report of a failed run
  as an artifact. Its job "Static analysis" runs the other tools of `npm run check` and lints the
  workflows; every finding fails it. The `changes` job skips the app checks for a change of only documentation pages, and
  the documentation build for a change only in `src/`, `public/` or the npm package files.
- `.github/workflows/codeql.yml` searches the code and the workflows for security problems with CodeQL, on every push to
  `main`, every pull request and once a week.
- `.github/workflows/deploy.yml` runs the linter and all tests again, also those in the browsers, builds the app into `dist/` and the documentation into
  `dist/docs/`, and publishes both to GitHub Pages on every push to `main`: the app at the root, the documentation under
  `/docs/`. It needs **Settings → Pages → Source: GitHub Actions** in the repository.
- Renovate opens update PRs for the npm packages, the workflow linters (`.github/requirements-lint.txt`) and the actions
  of the workflows. Actions are pinned to a commit, with the version in a comment. TypeScript stays at version 6 until
  vue-tsc supports 7.

## Releases

The website always runs the newest `main`, so a release only marks a version and tells users what is new. The app shows
the version from the newest git tag (`scripts/app-version.js`); `.github/workflows/release.yml` publishes the site again
after a release, so it shows the new one. The maintainer
publishes one with releasekit (`releasekit.toml`), with notes written from the pull requests since the last release. So
write the title and the description of a pull request for users: what changes for them, not how it is built.
