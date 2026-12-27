# Development

LocalDeck Label Studio is a Vue 3 app, built with Vite, in plain JavaScript and CSS. It runs entirely in the browser:
the build in `dist/` is a set of static files.
[CONTRIBUTING.md](https://github.com/markusressel/localdeck-label-studio/blob/main/CONTRIBUTING.md) explains how to run
it locally, the development tasks and the checks;
[AGENTS.md](https://github.com/markusressel/localdeck-label-studio/blob/main/AGENTS.md) has the rules for the code,
for people and for AI agents alike, among them the style and architecture of the Vue components.

## Architecture

```text
src/
  App.vue                     header, deck workspace, sidebar, print view
  composables/useStore.js     the store: puts the parts in store/ together
  composables/store/          settings, labels and decks, print layout, history (undo, redo), persistence (autosave, load, import, export)
  composables/useProjectFile.js  the Import and Export buttons: file input and download
  components/                 the parts of the screen and the shared input components
  components/deckWorkspace/   the parts of the deck and of the label library, the selected key, drag and drop
  components/labelEditor/     the sections of Edit Label
  components/printWorkspace/  the checklist, the sheet (pan, zoom, box selection, drag and drop) and the print settings
  utils/projectFormat.js      the project format: version, migrations, repair of loaded data
  utils/labelStyle.js         the style of a label: its overrides on top of the default styles
```

**State.** `src/composables/useStore.js` holds the state of the app in one store, which the parts of the screen get
with `useStore()`; shared components get props. Components keep only state that no other part needs, such as an open
menu. The store doesn't read or download files and doesn't touch the page: the file dialog, the download, the drag
image and messages are the work of the components and of `App.vue`.

**Labels and decks.** A label knows nothing about keys. Each deck maps the position of a key to the `id` of a label
(`slots: { "0": "<label id>" }`), so one label can be on several keys and decks. A style setting of a label that is
`null` uses the default style; `utils/labelStyle.js` resolves this for the preview and the editor.

**Saving.** A watcher saves the whole state into `localStorage` (key `localdeck-labels`) after a change. It waits
`AUTOSAVE_DELAY` (500 ms) and saves all changes until then at once, because the state holds the pictures as `data:`
URLs; `pagehide`, `beforeunload` and a hidden tab save a waiting change at once. The maps
`designSettings`, `printSettings` and `viewSettings` in `useStore.js` list the settings that are saved, exported and
imported; a new setting only needs an entry in the one that fits. The saved data has a version: when its format changes, `STATE_VERSION` in `utils/projectFormat.js`
goes up and a function in `migrations` updates older data, both from `localStorage` and from imported files.
[Project file](../reference/project-file.md) describes the format. If the saved data can't be read, `loadState()` keeps it
in `unreadableProject`, and nothing is saved while that is set: otherwise the next save would overwrite data that may be
repaired. `UnreadableProjectDialog.vue` asks the user what to do, and `useSavedProject.js` does it.

**Two tabs.** All tabs of a browser save to the same place. A tab that gets a `storage` event takes over the project of
the other tab, except for `viewSettings`, and doesn't save it again: that would start an endless exchange.

**Undo.** `store/history.js` compares the project with its last copy after every change, and keeps the copies as steps.
So a new action needs no code for undo. Changes of the same thing within a second are one step. `printSettings` make no
step of their own, but come back with a step that changed them: a deleted label gets its tick for printing back. A field
whose text is not part of the project has the attribute `data-own-undo`: there, Ctrl+Z is the undo of the browser.

**Printing.** The print view is a page of the real paper size in millimeters. All print rules are in
`src/assets/print.css`: it sets a page margin of zero, hides everything but the sheet, and undoes the zoom transform,
so the sizes in mm reach the paper. `usePrintPageSize.js` sets the `@page` size of the chosen **Paper Format** with a
`<style>` in the head (the formats are in `PAPER_FORMATS` of `utils/printGrid.js`). The sheet is a CSS grid with as
many columns as `cols` of the store, so the browser can't wrap a row differently. `rows` leaves out the rows that the
printer top margin pushes past the bottom margin, and the sheet never grows past the page, so nothing spills onto a
second page.

**Icons.** Icons are shown with the `@iconify/vue` component. The app ships those that its code names, in
`src/assets/icons.json`: run `npm run icons` after using a new one. All others come from the Iconify API, which the icon
search calls directly. `store/icons.js` puts the drawings of the icons on the labels into the project and hands them to
Iconify when a project is opened. As they become part of the page, `utils/iconDrawing.js` lets only plain shapes in from
a file. Emoji are detected with `\p{Extended_Pictographic}` (see AGENTS.md for why).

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

The rules for these pages are in [Writing the documentation](writing-docs.md).
