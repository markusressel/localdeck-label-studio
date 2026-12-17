# Development

LocalDeck Label Studio is a Vue 3 app, built with Vite, in plain JavaScript and CSS. It runs entirely in the browser:
the build in `dist/` is a set of static files.
[CONTRIBUTING.md](https://github.com/markusressel/localdeck-label-studio/blob/main/CONTRIBUTING.md) explains how to run
it locally, the development tasks and the checks;
[AGENTS.md](https://github.com/markusressel/localdeck-label-studio/blob/main/AGENTS.md) has the rules for the code,
for people and for AI agents alike.

## Architecture

```text
src/
  App.vue                     header, deck workspace, sidebar, print view
  composables/useStore.js     all state, saving, loading and migrations
  composables/usePrintCanvas.js  pan, zoom, box selection and drag and drop on the print sheet
  components/                 the parts of the screen and the shared input components
  utils/labelStyle.js         the style of a label: its overrides on top of the default styles
```

**State.** `src/composables/useStore.js` holds the state of the app in one store, which every component gets with
`useStore()`. Components keep only state that no other part needs, such as an open menu.

**Labels and decks.** A label knows nothing about keys. Each deck maps the position of a key to the `id` of a label
(`slots: { "0": "<label id>" }`), so one label can be on several keys and decks. A style setting of a label that is
`null` uses the default style; `utils/labelStyle.js` resolves this for the preview and the editor.

**Saving.** A watcher saves the whole state into `localStorage` (key `localdeck-labels`) after every change. The map
`persistedSettings` in the store lists the settings that are saved, exported and imported; a new setting only needs an
entry there. The saved data has a version: when its format changes, `STATE_VERSION` goes up and a function in
`migrations` updates older data, both from `localStorage` and from imported files.
[Project file](../reference/project-file.md) describes the format.

**Printing.** The print view is a page of the real paper size in millimeters. A print style sheet
(`src/assets/print.css` and the `@media print` rules of `App.vue`) hides everything but the sheet, and
`PrintWorkspace.vue` sets the `@page` size and a margin of zero.

**Icons.** Icons are shown with the `@iconify/vue` component, which loads them from the Iconify API; the icon search
calls that API directly. Emoji are detected with `\p{Extended_Pictographic}` (see AGENTS.md for why).

## Deployment

`.github/workflows/deploy.yml` builds the app into `dist/` and this documentation into `dist/docs/`, and publishes
both to GitHub Pages on every push to `main`: the app at
[markusressel.github.io/localdeck-label-studio/](https://markusressel.github.io/localdeck-label-studio/), the
documentation under `/docs/`. The app uses relative paths (`base: './'` in `vite.config.js`), so it works under any
path.

## Documentation

This site is built with [Zensical](https://zensical.org) from `docs/` and `zensical.toml`.

```sh
just docs          # build into site/; a broken link or anchor fails
just docs-serve    # preview on http://localhost:8001, rebuilt on every change
```

The rules for writing these pages are in the sections "Documentation" and "Writing docs" of
[AGENTS.md](https://github.com/markusressel/localdeck-label-studio/blob/main/AGENTS.md).
