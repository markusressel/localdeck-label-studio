# Writing the documentation

These are the rules for the pages of this site, for people and for AI agents. The site is built with
[Zensical](https://zensical.org) from `docs/` and `zensical.toml`.

## Where things belong

The docs are not versioned: they describe the app as it is on `main`, which is the version everyone uses. The sections
are folders, as in the navigation:

| Folder | Holds |
|---|---|
| `index.md`, `getting-started.md` | What the app is, and a first label sheet from the start to the keycap |
| `usage/` | Every part of the app and every setting: the screen and its words, labels, decks, project settings, the backlight preview, printing, saving |
| `guides/` | One goal from start to end: printing on film, cutting, a deck for one room, backups |
| `reference/` | Sizes and sheet capacity, keyboard and mouse, the project file, browsers, privacy |
| `development/` | How the app is built and why, deployment, the docs themselves |
| `images/` | Screenshots of the real app, the logo (a copy of `public/favicon.svg`), product photos |

## Changing the site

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

## Writing for the reader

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
