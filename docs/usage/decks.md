# Decks

A deck is one LocalDeck in the app: a grid of keys, with a label in each key. A project can hold several decks, for
example one per room, and they share one [label library](labels.md#the-label-library).

## Choose, add, rename and delete decks

The drop-down list at the top left of the deck shows the name of the deck you are looking at. Click it to switch to another deck. The three
buttons next to it:

- **+** adds a deck. The app asks for its name. The new deck has 6 columns and 4 rows, no labels, and is shown at once.
- The pencil renames the deck you are looking at.
- The bin deletes the deck you are looking at, after a question. The labels stay in the label library. The last deck
  can't be deleted.

The name and the question appear in a small window over the app. Enter confirms. **Cancel**, Esc or a click next to
the window closes it without a change. A name can't be empty: spaces at its start and end are dropped.

[Undo](saving.md#undo-and-redo) puts it back. To empty a deck at once, delete it and add a new one: its labels stay in the library.

## The size of a deck

A LocalDeck has 6 columns and 4 rows, and so does a new deck. Keep that size for a LocalDeck, also if only some keys
get a label. Change it for a keyboard with another number of keys. **Grid Columns** and **Grid Rows** under
[LocalDeck Hardware](project-settings.md#localdeck-hardware) in Project Settings change the deck you are looking at,
from 1 to 24 each.

Each label stays in its column and row when the size changes. With 5 columns instead of 6, the labels of the last
column are hidden, and all others stay where they were.

!!! note "Hidden labels"
    Labels that no longer fit are hidden. The deck remembers their keys: they come back when you make the deck bigger
    again. Until then, the [print view](printing.md#choose-the-labels) doesn't list them with the deck, and
    **Fill Empty Deck Slots** can put them onto a free key. To get rid of them for good, make the deck bigger, take
    them off their keys, and make it smaller.

The small number at the corner of each key counts the keys from the bottom left: 1 is the key at the bottom left, the
count goes left to right, then up one row.

## Put labels on keys

Click an empty key to make a new label for it. Its text is ready to be typed in **Edit Label**.

Drag a label from the label library onto a key. The label stays in the library, so the same label can go onto several
keys. If the key had a label, the new one replaces it.

Drag a label from one key to another to move it. If the other key has a label, the two swap places.

**Fill Empty Deck Slots** above the label library fills every empty key of the deck with a label that is not on a key of
this deck yet (a hidden key doesn't count). It takes the labels in the order of the library, and stops when every key
has a label or every label is on this deck.

### Put labels on keys with the keyboard

Press Tab until a key of the deck or a label in the library has a white frame. The arrow keys move the frame.

- To put a label from the library on a key, press Ctrl+C on the label, go to the key, and press Ctrl+V. You can press
  Ctrl+V on more keys.
- To move a label from one key to another, press Ctrl+X on the first key and Ctrl+V on the other one. If that key has a
  label, the two swap places.
- To make a new label, press Enter on an empty key.

On a Mac, use Cmd instead of Ctrl. [Keyboard and mouse](../reference/keyboard-and-mouse.md#deck-and-label-library) lists
all keys.

## Take a label off a key

Click the key, or move to it with the arrow keys, and press Delete or Backspace. The key is empty, and the label stays in
the label library. Only the key you chose is emptied: if the same label is on other keys, it stays there. Do the same on
each of them to take it off there too.

Delete and Backspace do nothing in these cases:

- the label was selected in the label library, not on a key,
- a field, button, switch or list of the app has the focus: click the key again first,
- the print view is open: close it first.

To remove a label from the project, delete it in **Edit Label**: see [Designing labels](labels.md#the-label-library).
