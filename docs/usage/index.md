# The screen

This section explains every part of the app. This page names the parts of the screen and the words the other pages
use for them.

![The app: the header at the top, the deck and the label library on the left, Project Settings and Edit Label on the right](../images/screenshot.png){ .screenshot }

## The parts

The **header** at the top holds these buttons:

- The two arrows take back your last change, and bring it back again. See
  [Undo and redo](saving.md#undo-and-redo).
- **Help** opens a menu with links to this documentation, to the forms for [a bug or an idea](#report-a-bug), and to
  the list of releases. At its bottom is the version of the app.
- **GitHub** opens the project page on GitHub in a new tab, with the source code of the app.
- **Import** loads a project from a file, and **Export** saves the project to a file. See
  [Saving and loading](saving.md).
- **Print** opens the [print view](printing.md), where you choose the labels to print and arrange them on the sheet.
  While the print view is open, the button reads **Close Print**.

The **deck** at the top left is a picture of a LocalDeck with your labels in its keys. Above it are the list of your
decks and the light of the keys. See [Decks](decks.md) and [Backlight preview](backlight-preview.md).

The **label library** at the bottom left shows all labels of the project, also those that are on no key. See
[Designing labels](labels.md#the-label-library).

**Project Settings** at the top right hold what all labels share: their size, their material, their default look and
the number of keys of the deck. While a label is selected, only their title shows: click it to open them. See
[Project settings](project-settings.md).

**Edit Label** at the bottom right changes the label you selected. See [Designing labels](labels.md).

The bar between the deck and the label library, and the bar between the open Project Settings and Edit Label, change the
height of the parts: drag them up or down. The deck grows and shrinks with its part, so that you see all of its keys. A
double click on the bar below the deck gives it its normal height again.

## Report a bug

**Report a bug** in the **Help** menu opens a form on GitHub, with the version of the app and the name of your browser
filled in. Say what you did, what happened, and what you expected. **Suggest an idea** opens a form for something you
miss. You need a GitHub account to send them, and everyone can read what you write.

A version such as `1.0.0+3 (abc1234)` means: three changes newer than release 1.0.0.

## Words

These pages use a few words for the things in the app:

Project
:   Everything you made in the app: the labels, the decks, the settings and what you chose to print. The app keeps one
    project, and [saves it](saving.md) in your browser.

Label
:   One printed square for one key: its text, its icon, emoji or picture, and its colors.

Deck
:   One LocalDeck, with the label of each of its keys. A project can have several decks, for example one per room. See
    [Decks](decks.md).

Key
:   The place of one key in the deck. The app also calls it a "slot", for example in the button **Fill Empty Deck
    Slots**.

Default style
:   The size and color of the text and the icon, and the background color, that every label uses unless it sets its
    own. They are set in [Project settings](project-settings.md#default-label-styles).

Override
:   A setting of one label that replaces a default style for that label only. See [Designing labels](labels.md).

Material
:   What you print on: transparent film, thin paper or thick paper. It changes how the
    [backlight preview](backlight-preview.md) lets the light through.
