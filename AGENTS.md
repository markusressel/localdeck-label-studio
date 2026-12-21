# LocalDeck Label Studio

## Goal
A local, web-based tool for designing and printing LocalDeck keycap labels. The tool enables users to create a grid of custom labels using text, Material Design Icons, and local image uploads. When printed, it outputs a clean grid of labels perfectly sized for Cherry MX relegendable keycaps (typically ~14x14mm), complete with cut lines, without any browser UI or margins.

## Tech Stack
- **Frontend Framework:** Vue.js 3
- **Build Tool:** Vite
- **Language:** JavaScript / HTML / CSS
- **Styling:** Vanilla CSS (with `@media print` for print optimization)
- **Icons:** Iconify (for Material Design Icons)
- **Hosting:** GitHub Pages (fully client-side, no backend); the documentation site (Zensical) under `/docs/`
- **Static analysis:** `npm run check` runs Prettier (`npm run format` applies it), ESLint, stylelint, vue-tsc (types from JSDoc comments), knip (unused code), dependency-cruiser (import rules) and jscpd (copied code); `just lint-workflows` checks the GitHub workflows. Run `npm run check` and `npm test` before committing: Vite builds code with undefined names without complaint, so only the checks catch them. Fix findings; switch a rule off only for a single line, with the reason in a comment.

## Project Structure
- `index.html`: Main entry point.
- `src/App.vue`: Main application wrapper. Includes the Header, Sidebar (LabelEditor), DeckWorkspace, and PrintWorkspace.
- `src/composables/useStore.js`: Core reactive state management, legacy `localStorage` migrations, and label data models.
- `src/components/DeckWorkspace.vue`: The interactive macro-pad layout preview and Deck Manager.
- `src/components/PrintWorkspace.vue`: The printable layout view where users drag labels onto a virtual sheet of paper.
- `src/components/LabelEditor.vue`: UI component for editing the properties of a single label (text, icon, overrides).
- `src/components/LabelPreview.vue`: Pure UI component for rendering the label itself across the library, workspace, and print grids.
- `docs/`, `zensical.toml`: The documentation site, see "Documentation" below.

## Strict Project Guidelines (AI Instructions)

### 1. UI Component Library
The native form elements don't fit the dark glass look of the app and differ between browsers, so ESLint rejects them outside our own controls. Use:

- **Dropdowns / Selects:** `<CustomSelect v-model="..." :options="OPTIONS" />`, with `OPTIONS` as `[{ value: '...', label: '...' }]` in the script.
- **Checkboxes / Booleans:** `<CustomCheckbox v-model="...">Text Label</CustomCheckbox>`, or `<CustomSwitch v-model="..." />`.
- **Colors:** `<ColorPicker v-model="..." />`.
- **Sliders:** `<CustomSlider v-model="..." :min="0" :max="100" :step="1" />`.
- **Numeric Inputs (with Up/Down Steppers):** `<NumberStepper v-model="..." :min="0" :max="100" />`.
- **Text Inputs / Textareas:** `<CustomInput v-model="..." [multiline] [icon="mdi:..."] />`.
- **Icons:** `<Icon icon="mdi:name" />` of `@iconify/vue`. The legacy `<span class="iconify">` changes the DOM behind Vue's back and causes silent crash loops.

### 2. Global State Management
The application's core reactive state is centralized in `src/composables/useStore.js`.
- Always pull reactive state by destructuring the store hook: `const { activeDeckId, labels, etc } = useStore()`.
- Do not build complex local reactive state in components if it needs to be accessed globally (like printing layouts or deck configurations).

### 3. Multiple Decks Architecture
- Labels no longer contain hardcoded `deckSlot` coordinates.
- Spatial layout is handled exclusively by the `decks` array in `useStore.js`, where each deck has a `slots: { [slotIndex]: labelId }` map.

### 4. Emoji Detection
Use `isEmoji()` of `src/utils/emojiUtils.js`, or `/\p{Extended_Pictographic}/u`. Ranges of code points miss emoji with a variation selector (`▶️`, `⚙️`), so ESLint rejects them.

### 5. Drag and Drop Architecture
The application features a distinct Drag and Drop engine between the Label Library and the Deck Workspace.
- When initiating a drag event, you MUST inject a `source` string into the `dataTransfer` payload (`e.dataTransfer.setData('source', 'library' | slotIndex)`).
- **Library Stamping:** If a label is dragged from the `library`, dropping it onto a deck slot MUST duplicate/stamp the label ID onto the new slot without removing it from its previous slots.
- **Deck Moving:** If a label is dragged from an existing deck slot, dropping it onto a new deck slot MUST move/swap the label and clear the old slot.

### 6. UI/UX Layout & Sidebar Scrollbars
- **Grouped Checklists:** When rendering grouped data (e.g., labels belonging to decks), favor a vertical "tree-style" layout. Parent categories should feature a master checkbox (capable of handling indeterminate `[-]` states) to toggle all children, with children visually indented below using subtle structural connector lines.
- **Scrollbar Edge Alignment:** Scrollable containers inside sidebars must have their scrollbars flush against the screen edge. Achieve this by moving structural padding to the parent sidebar container (e.g., `padding: 1.5rem 0.5rem 0.5rem 1.5rem`) rather than relying on negative margins or nested padded borders, avoiding situations where `overflow: hidden` accidentally clips the scrollbar.

## Vue style and architecture

What needs judgement; the rest is in `eslint.config.js` and `stylelint.config.js`, whose messages name the replacement.
Older code breaks some of these rules: don't copy it, and fix the part you change.

**Where code goes**

1. **Split a component** when its script holds two groups of state that don't read each other, or when a part of its
   template has a heading of its own: each part can then be read and tested alone. Example: `ColorPicker.vue` with
   `colorPicker/ColorWheel.vue`.
2. **Extract a composable** when logic owns a listener, timer or observer, or when two components need it. Logic that
   needs no Vue is a plain function in a `.js` file, the cheapest thing to test. Example: `colorPicker/usePointerDrag.js` and
   `colorPicker/colorMath.js`.
3. **Put a file next to its only user** (`components/colorPicker/`). It moves up to `components/`, `composables/` or
   `utils/` when a second, unrelated part uses it, so the place tells who depends on it.
4. **State goes into the store** if it is saved with the project, or if two components need it that are not parent and
   child. All other state stays in its component, where it ends with it. Example: `librarySearch` in `DeckWorkspace.vue`.
5. **Only the parts of the screen call `useStore()`**: `App.vue`, the workspaces, `Sidebar.vue`, `LabelEditor.vue`. A
   component used in several places gets props and emits events, so it works with any data. Example: `NumberStepper.vue`.

**State and effects**

6. **Labels, decks and the places on the sheet change only through a function of the store**, so each change has one name
   and one place for its checks. A single setting may be bound with `v-model`. Example: `updateLabel` in `LabelEditor.vue`.
7. **Store functions take values, not DOM events or elements**: they must work in a test without a page. The component reads
   the event. Example: `placeLabelInSlot(labelId, slot, fromSlot)`.
8. **Derive with `computed`; do the consequences of an action in the function of that action.** `watch` is for what lies
   outside Vue (DOM, storage, network) and for a new value from the parent. A watcher that sets other state hides why it changed:
   ```js
   const setMaterial = (material) => { labelMaterial.value = material; applyPreset(material) } // not watch(labelMaterial, …)
   ```
9. **`shallowRef` for a value that is only ever replaced** (a `Set`, a search result, a rectangle), `ref` for one that is
   changed in place: the kind of ref says how to update it. Example: `composables/usePrintCanvas.js`.
10. **A composable** starts with `use`, takes refs or getters (more than two: one options object), never `props`, `emit` or
    template ref names, and returns one ref or a plain object of refs and functions. So its inputs show in the call, and
    destructuring keeps it reactive. Example: `popover/usePopover.js`.
11. **Whoever starts something outside Vue ends it.** Listeners for the life of a component use `useEventListener()`; those of
    a drag go on release and on unmount; a request in a watcher is aborted with `onWatcherCleanup()`. Example:
    `colorPicker/usePointerDrag.js`.

**Templates, styles, tests**

12. **A template expression has at most one operator or call.** Anything longer gets a name: a `computed`, or a function for the
    item of a `v-for`. Example: `pointerStyle` in `ColorWheel.vue`.
13. **A component styles its inside, its parent the place around it** (margin, width, position), so it fits anywhere. Values that
    change at runtime go in as CSS variables. Example: `--selected-color` in `ColorPicker.vue`.
14. **A color that two components share is a variable** in `src/colors.css`, named by its purpose (`--primary`), so a change of
    the theme is one edit.
15. **Test what a user or caller sees**: mount, send DOM events, check the DOM and the emitted events; no `wrapper.vm`, no
    mocked children. Test the store with a `createStore()` of its own, so no state leaks between tests. A fixed bug gets a test
    that fails without the fix. Examples: `CustomSelect.spec.js`, `autosave-delay.test.js`.

## Documentation

The [`docs/`](docs/index.md) folder is the documentation site (Zensical, see `zensical.toml`). `.github/workflows/deploy.yml`
publishes it with the app on every push to `main`: the app at https://markusressel.github.io/localdeck-label-studio/,
the docs under `/docs/`. The docs are not versioned: they describe the app as it is on `main`, which is the version
everyone uses. Its sections are folders, as in the navigation:

| Folder | Holds |
|---|---|
| `index.md`, `getting-started.md` | What the app is, and a first label sheet from the start to the keycap |
| `usage/` | Every part of the app and every setting: the screen and its words, labels, decks, project settings, the backlight preview, printing, saving |
| `guides/` | One goal from start to end: printing on film, cutting, a deck for one room, backups |
| `reference/` | Sizes and sheet capacity, keyboard and mouse, the project file, browsers, privacy |
| `development/` | How the app is built and why, deployment, the docs themselves |
| `images/` | Screenshots of the real app, the logo (a copy of `public/favicon.svg`), product photos |

- A new page goes into the folder of its kind and into `nav` of `zensical.toml`.
- When a change affects what a user sees or does (a new or changed setting, button, default, file field or behaviour),
  update the matching pages in the same pull request, and retake a screenshot that no longer matches the app.
- `just docs` builds the site and must pass: a broken link or anchor fails. `just docs-serve` previews it on
  http://localhost:8001. Links between pages are relative (`../usage/labels.md#transparent-colors`, anchors as the site
  makes them); links to files outside `docs/` are absolute GitHub URLs.
- `docs/javascripts/terms.js` links the first mention of a term on each page to the section that explains it, like
  Wikipedia. A new concept with a section of its own gets an entry; `just docs` checks the targets
  (`scripts/check-terms.py`). Write the term the same way everywhere, so it is found.
- Notes use the site's admonitions (`!!! note`, `!!! warning "Title"`), not GitHub's `> [!NOTE]`. The README is for
  GitHub and keeps `> [!NOTE]`.
- The theme (`docs/stylesheets/extra.css`) takes its colors from the app (`src/colors.css`); its header names the
  source of each color. Don't give `.md-nav__link--active` a margin or padding: the theme draws that box with its own
  padding, and an extra one shifts it out of line on wide screens.
- Never link private repositories in the docs or the README.

## Writing docs

The user pages (all but `development/`) are for a LocalDeck owner who wants nice labels, is not technical and has never
seen the app. On a page:

- Full sentences with their verbs. A list of several things is a bulleted list.
- Explain a term with things the reader knows, the first time it appears, then an example. Never explain a term with
  two other new terms.
- Show before you tell: a screenshot or a short example first, then say which part is which.
- Concrete beats general when it is as short: "the bin next to the list of decks", not "the delete control".
- One word for one thing, as `usage/index.md` defines them: a "label", a "deck", a "key" (not "slot", except in the
  name of the button), the "label library", a "default style", an "override", the "print view". Names of buttons and
  fields are written as the app writes them, in bold: **Fill Empty Deck Slots**.
- Each detail has one home, by section, and the others link to it:
    - Home and Getting started: what it is, why, and the first sheet. No defaults or edge cases.
    - Using the app: every part and setting, what it does, its default, its range.
    - Guides: one goal from start to end; settings only as far as the goal needs them.
    - Reference: everything else for users: sizes, inputs, the file format, browsers, privacy.
    - Development: how and why it works that way.
- Every statement must be true for the code. Don't describe a feature the app doesn't have.
