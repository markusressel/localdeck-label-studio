# Decks

A deck is one LocalDeck in the app: a grid of keys, with a label in each key. A project can hold several decks, for
example one per room, and they share one [label library](labels.md#the-label-library).

## Choose, add, rename and delete decks

The list at the top left of the deck shows the deck you are looking at. Click it to switch to another deck. The three
buttons next to it:

- **+** adds a deck. The app asks for its name. The new deck has 6 columns and 4 rows, no labels, and is shown at once.
- The pencil renames the deck you are looking at.
- The bin deletes the deck you are looking at, after a question. The labels stay in the label library. The last deck
  can't be deleted.

## The size of a deck

A LocalDeck has 6 columns and 4 rows, and so does a new deck. **Grid Columns** and **Grid Rows** under
[LocalDeck Hardware](project-settings.md#localdeck-hardware) in Project Settings change the deck you are looking at,
from 1 to 24 each.

!!! warning "Set the size first"
    The app counts the keys of a deck row by row. If you change the number of columns after placing labels, the labels
    keep their count but not their place: with 5 columns instead of 6, the last label of the first row moves down to
    the start of the second row. Labels beyond the last key of a smaller deck are hidden, and come back when the deck grows
    again. Hidden labels still count as on the deck: the print view lists them with the deck, and **Fill Empty Deck
    Slots** skips them.

The small number at the corner of each key counts the keys from the bottom left: 1 is the key at the bottom left, the
count goes left to right, then up one row.

## Put labels on keys

Drag a label from the label library onto a key. The label stays in the library, so the same label can go onto several
keys. If the key had a label, the new one replaces it.

Drag a label from one key to another to move it. If the other key has a label, the two swap places.

**Fill Empty Deck Slots** above the label library fills every empty key of the deck with a label that is not on this
deck yet, in the order of the library, until either runs out.

## Take a label off a key

Click the key and press Delete or Backspace. The key is empty, and the label stays in the label library. If the label
is on several keys of this deck, each press takes it off one of them.

To remove a label from the project, delete it in **Edit Label**: see [Designing labels](labels.md#the-label-library).
