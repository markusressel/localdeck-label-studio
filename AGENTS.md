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
- **Static analysis:** `npm run check` runs ESLint, stylelint, vue-tsc (types from JSDoc comments), knip (unused code), dependency-cruiser (import rules) and jscpd (copied code); `just lint-workflows` checks the GitHub workflows. Run `npm run check` and `npm test` before committing: Vite builds code with undefined names without complaint, so only the checks catch them. Fix findings; switch a rule off only for a single line, with the reason in a comment.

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
NEVER use native HTML form elements for complex inputs. We have custom Vue 3 components designed specifically to fit the application's dark-mode/glassmorphism aesthetic.
Always import and utilize these instead:

- **Dropdowns / Selects:** Use `<CustomSelect v-model="..." :options="[{value: '...', label: '...'}]" />`. Do NOT use native `<select>`.
- **Checkboxes / Booleans:** Use `<CustomCheckbox v-model="...">Text Label</CustomCheckbox>`. Do NOT use native `<input type="checkbox">`.
- **Colors:** Use `<ColorPicker v-model="..." />`. Do NOT use native `<input type="color">`.
- **Sliders:** Use `<CustomSlider v-model="..." :min="0" :max="100" :step="1" />`. Do NOT use native `<input type="range">`.
- **Numeric Inputs (with Up/Down Steppers):** Use `<NumberStepper v-model="..." :min="0" :max="100" />`.
- **Text Inputs / Textareas:** Use `<CustomInput v-model="..." [multiline] [icon="mdi:..."] />`. Do NOT use native `<input type="text">` or `<textarea>`.
- **Icons:** Use the official `@iconify/vue` component: `<Icon icon="mdi:name" />`. Do NOT use the legacy vanilla `<span class="iconify">` tags, as they mutate the VDOM and cause silent Vue crash loops.

### 2. Global State Management
The application's core reactive state is centralized in `src/composables/useStore.js`.
- Always pull reactive state by destructuring the store hook: `const { activeDeckId, labels, etc } = useStore()`.
- Do not build complex local reactive state in components if it needs to be accessed globally (like printing layouts or deck configurations).

### 3. Multiple Decks Architecture
- Labels no longer contain hardcoded `deckSlot` coordinates.
- Spatial layout is handled exclusively by the `decks` array in `useStore.js`, where each deck has a `slots: { [slotIndex]: labelId }` map.

### 4. Emoji Detection
NEVER use legacy unicode block ranges (e.g., `/[\u{1F300}-\u{1F6FF}]/u`) to detect emojis, as they silently fail on emojis that utilize Variation Selectors (like `▶️` or `⚙️`). 
Always use the modern ES2018 native property escape: `/\p{Extended_Pictographic}/u.test(str)`.

### 5. Drag and Drop Architecture
The application features a distinct Drag and Drop engine between the Label Library and the Deck Workspace.
- When initiating a drag event, you MUST inject a `source` string into the `dataTransfer` payload (`e.dataTransfer.setData('source', 'library' | slotIndex)`).
- **Library Stamping:** If a label is dragged from the `library`, dropping it onto a deck slot MUST duplicate/stamp the label ID onto the new slot without removing it from its previous slots.
- **Deck Moving:** If a label is dragged from an existing deck slot, dropping it onto a new deck slot MUST move/swap the label and clear the old slot.

### 6. UI/UX Layout & Sidebar Scrollbars
- **Grouped Checklists:** When rendering grouped data (e.g., labels belonging to decks), favor a vertical "tree-style" layout. Parent categories should feature a master checkbox (capable of handling indeterminate `[-]` states) to toggle all children, with children visually indented below using subtle structural connector lines.
- **Scrollbar Edge Alignment:** Scrollable containers inside sidebars must have their scrollbars flush against the screen edge. Achieve this by moving structural padding to the parent sidebar container (e.g., `padding: 1.5rem 0.5rem 0.5rem 1.5rem`) rather than relying on negative margins or nested padded borders, avoiding situations where `overflow: hidden` accidentally clips the scrollbar.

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
