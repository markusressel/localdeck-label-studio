# LocalDeck Label Studio

A web app to design labels for the keycaps of a LocalDeck and print them in their real size: text, icons, emoji and
pictures on a sheet with cut lines, by default 14 × 14 mm for Cherry MX relegendable keycaps. It runs entirely in the
browser, without a backend.

Vue 3.5 with `<script setup>`, Vite, plain JavaScript with types in JSDoc comments, plain CSS, and
[Reka UI](https://reka-ui.com) inside our own components (see "User interface"). No TypeScript files, no Pinia, no
router, no CSS framework, no other component library: don't add one without asking.

## Before you commit

```sh
npm run format     # Prettier, writes the files
npm run check      # format, ESLint, stylelint, types, unused code, import rules, copied code
npm test
npm run test:e2e   # browser tests of the built app: dragging, saving, printing
just docs          # after a change in docs/ or zensical.toml
just lint-workflows  # after a change in .github/
```

- Vite builds code with undefined names without complaint: only the checks catch them.
- `vue-tsc` checks the types in strict mode. A parameter gets its type in JSDoc, a shape that several files use comes from
  `src/types.js` (`/** @import { Label } from '../types.js' */`). No `any`, no `@ts-ignore`: narrow the type instead.
- Fix a finding. Where a rule is wrong, switch it off for that line only, with the reason in the comment.
- The size limits in `eslint.config.js` sit just above today's longest file. Never raise one: split the file. Lower the
  limit when that file gets shorter.
- A change that a user sees or does (a setting, button, default, file field, behaviour) updates its pages in `docs/` in
  the same pull request, and the screenshots that no longer match.

[CONTRIBUTING.md](CONTRIBUTING.md) lists every task and what CI runs.

## Where things are

[docs/development/index.md](docs/development/index.md) explains the architecture: read it before you change the store,
saving, or printing.

| Path | Holds |
|---|---|
| `src/App.vue` | The header, and the parts of the screen below it |
| `src/components/DeckWorkspace.vue` | The deck with its preview, and the label library; its parts are in `deckWorkspace/` |
| `src/components/Sidebar.vue`, `ProjectSettings.vue`, `LabelEditor.vue` | Project Settings, and Edit Label below them, with its sections in `labelEditor/` |
| `src/components/PrintWorkspace.vue` | The print view; its parts are in `printWorkspace/` |
| `src/components/LabelPreview.vue` | One label, as the deck, the library and the sheet show it |
| `src/composables/useStore.js`, `store/` | The one shared store: settings, labels and decks, print layout, saving |
| `src/utils/` | Functions without state or UI |
| `src/types.js` | The shapes that several files share, as JSDoc types: label, deck, project, print entry |
| `src/assets/print.css` | All rules for the printed page |
| `e2e/` | The browser tests: only for what jsdom can't show (layout, drag and drop, printing); see [CONTRIBUTING.md](CONTRIBUTING.md) |
| `docs/`, `zensical.toml` | The documentation site |

Components may import composables, and both may import `utils`, never the other way round (`.dependency-cruiser.js`).

## How the app must behave

- **A label doesn't know its key.** Only a deck does: `deck.slots` maps the position of a key to the `id` of a label, so one
  label can be on several keys and decks.
- **Dragging from the library stamps, dragging from a key moves.** A label from the library is added to the key and stays
  on its other keys. A label from a key leaves that key, and swaps with a label that is already on the new one. The drag
  carries where it began (`source`: `library` or the position of the key), and `placeLabelInSlot()` does the rest. On the
  keyboard, Ctrl+C stamps and Ctrl+X moves (`deckWorkspace/useTileCommands.js`).
- **Saved projects must keep loading**, from the browser and from old files. A new setting gets an entry in
  `designSettings`, `printSettings` or `viewSettings` of `useStore.js`. A change of the format raises `STATE_VERSION` in `utils/projectFormat.js` and adds
  a function to `migrations`, with a test.
- **Data that can't be read is never overwritten** before the user decides: autosave is off while the store has an
  `unreadableProject`.
- **Emoji** are detected with `isEmoji()` of `utils/emojiUtils.js`. Ranges of code points miss emoji with a variation
  selector (`▶️`, `⚙️`).

## User interface

The native form elements don't fit the dark glass look and differ between browsers, so ESLint rejects them. Use:

| For | Use |
|---|---|
| A choice from a list | `<CustomSelect v-model="…" :options="OPTIONS" aria-label="…" />`, with `OPTIONS` as `[{ value, label }]` in the script |
| On or off | `<CustomCheckbox v-model="…">Text</CustomCheckbox>` or `<CustomSwitch v-model="…" aria-label="…" />` |
| A color | `<ColorPicker v-model="…" aria-label="…" />` |
| A value in a range | `<CustomSlider v-model="…" :min="0" :max="100" :step="1" aria-label="…" />` |
| An exact number | `<NumberStepper v-model="…" :min="0" :max="100" aria-label="…" />` |
| Text | `<CustomInput v-model="…" aria-label="…" />`, with `multiline` or `icon="mdi:…"` if needed |
| An icon | `<Icon icon="mdi:…" />` of `@iconify/vue`, then `npm run icons`, which ships it with the app; `<span class="iconify">` changes the DOM behind Vue's back and crashes it |
| A question or a message | `ConfirmDialog.vue`, `AlertBox.vue` |

- **Give every control a name** for screen readers with `aria-label`, the same words as the visible label next to it.
- **Reka UI** brings the behaviour of `ConfirmDialog.vue`, `CustomSelect.vue` and `CustomSlider.vue` (focus, keys, touch,
  the place of a popup) without any style. Use it for a new standard widget, wrapped in a component of ours with our
  look, never directly in a part of the screen. Scoped styles don't reach every element of Reka UI: give it an element
  of ours with `as-child`, as `CustomSelect.vue` does.
- `NumberStepper.vue`, `CustomCheckbox.vue`, `CustomSwitch.vue` and `ColorPicker.vue` stay without Reka UI: they do more
  than its parts (a number is used while it is typed and in the decimal format of the browser, a checkbox can hold a
  list), or as much with less code.
- **The mouse wheel changes a number field only while it has the focus.** Otherwise it scrolls, so nobody changes a value
  by scrolling past it.
- **Grouped checklists** are trees: a checkbox for the group with the state "some of them" (`indeterminate`), its items
  indented below it with thin connector lines. Example: `printWorkspace/PrintChecklist.vue`.
- **The scrollbar of a sidebar touches the edge of the sidebar.** Put the padding on the sidebar around the scrolling
  element, with little on the side of the scrollbar (`padding: 1.5rem 0.5rem 0.5rem 1.5rem`), not negative margins:
  `overflow: hidden` cuts those off.

## Vue style and architecture

What needs judgement; the rest is in `eslint.config.js` and `stylelint.config.js`, whose messages name the replacement.
Older code breaks some of these rules: don't copy it, and fix the part you change.

**Where code goes**

1. **Split a component** when its script holds two groups of state that don't read each other, or when a part of its
   template has a heading of its own: each part can then be read and tested alone. Example: `LabelEditor.vue` with
   the sections in `labelEditor/`.
2. **Extract a composable** when logic owns a listener, timer or observer, or when two components need it. Logic that
   needs no Vue is a plain function in a `.js` file, the cheapest thing to test. Example: `colorPicker/usePointerDrag.js` and
   `utils/colorMath.js`.
3. **Put a file next to its only user** (`components/colorPicker/`). It moves up to `components/`, `composables/` or
   `utils/` when a second, unrelated part uses it, so the place tells who depends on it.
4. **State goes into the store** if it is saved with the project, or if two components need it that are not parent and
   child. All other state stays in its component, where it ends with it. Example: `search` in `LabelLibrary.vue`.
5. **Only the parts of the screen call `useStore()`**: `App.vue`, the workspaces, `Sidebar.vue`, `ProjectSettings.vue`,
   `LabelEditor.vue`. A
   component used in several places gets props and emits events, so it works with any data. The parts of a
   workspace get theirs from it the same way. Examples: `LabelPreview.vue`, `deckWorkspace/DeviceGrid.vue`.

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
   changed in place: the kind of ref says how to update it. Example: `printWorkspace/useBoxSelection.js`.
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

`docs/` is written for LocalDeck owners who are not technical. Before you write or change a page, read
[docs/development/writing-docs.md](docs/development/writing-docs.md): where each thing belongs, the words to use, and how
the site is built. Every statement must be true for the code, and private repositories are never linked.
