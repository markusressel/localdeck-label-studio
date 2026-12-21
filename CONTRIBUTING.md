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
| Unit tests | `npm test` | `just test` (in watch mode) |
| Coverage report | `npm run test:coverage` | `just coverage` |
| Build the documentation (strict) | | `just docs` |
| Preview the documentation on http://localhost:8001 | | `just docs-serve` |

The documentation tasks and `just lint-workflows` need [uv](https://docs.astral.sh/uv/) (it runs
[Zensical](https://zensical.org) and the workflow linters).
How to write the documentation is in the sections "Documentation" and "Writing docs" of [AGENTS.md](AGENTS.md).

Tech stack: Vue 3, Vite, plain JavaScript and CSS, Iconify, Vitest, ESLint and Prettier.

The code is plain JavaScript, but `vue-tsc` checks its types: they come from the JSDoc comments and the props of the
components. The import rules are in `.dependency-cruiser.js`: components may use composables, and composables may use
`src/utils`, but never the other way round.

Prettier formats the code with the options of the official Vue template, create-vue; `npm run format` does it before a
commit, or your editor on saving. The commit that reformatted
all files is in `.git-blame-ignore-revs`: `git config blame.ignoreRevsFile .git-blame-ignore-revs` makes `git blame` skip it.
The style of the code is enforced by ESLint and stylelint where a rule can decide it (`npm run lint:fix` corrects much of
it); the rest is in "Vue style and architecture" of [AGENTS.md](AGENTS.md). The limits on the length of a file or block are
just above today's longest: when you make that one shorter, lower the limit.

Project layout:

- `src/composables/useStore.js`: global state, persistence and saved-data migrations
- `src/composables/usePrintCanvas.js`: print sheet interaction (pan, zoom, selection, drag and drop)
- `src/components/`: UI components, including the shared input components
  (`CustomSelect`, `CustomCheckbox`, `ColorPicker`, `NumberStepper`, …)
- `src/utils/`: pure helpers, for example `labelStyle.js`, which resolves per-label overrides against the
  global settings

The build uses relative asset paths (`base: './'`), so `dist/` can be hosted as-is on GitHub Pages or any
static file host.

Run `npm run check` and `npm test` before committing: Vite builds code with undefined names without
complaint, so only the checks catch them. Fix a finding rather than switching off its rule. Where a rule is wrong,
switch it off for that line and say why in the comment.

## CI and deployment

- `.github/workflows/ci.yml` lints, tests (with coverage) and builds every push to `main` and every pull request, and
  builds the documentation strictly. Its job "Static analysis" runs the other tools of `npm run check` and lints the
  workflows; every finding fails it. The `changes` job skips the app checks for a change of only documentation pages, and
  the documentation build for a change only in `src/`, `public/` or the npm package files.
- `.github/workflows/codeql.yml` searches the code and the workflows for security problems with CodeQL, on every push to
  `main`, every pull request and once a week.
- `.github/workflows/deploy.yml` runs the checks again, builds the app into `dist/` and the documentation into
  `dist/docs/`, and publishes both to GitHub Pages on every push to `main`: the app at the root, the documentation under
  `/docs/`. It needs **Settings → Pages → Source: GitHub Actions** in the repository.
- Renovate opens update PRs for the npm packages, the workflow linters (`.github/requirements-lint.txt`) and the actions
  of the workflows. Actions are pinned to a commit, with the version in a comment. TypeScript stays at version 6 until
  vue-tsc supports 7.
