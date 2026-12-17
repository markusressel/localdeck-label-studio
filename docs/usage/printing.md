# Printing

**Print** in the header opens the print view. In it you choose which labels to print, arrange them on the sheet and
print the sheet. **Close Print** in the header, or **Cancel** at the bottom right, closes it again.

![The print view: the labels to print on the left, the sheet in the middle, the print settings on the right](../images/print-view.png){ .screenshot }

## Choose the labels

**Labels to Print** on the left lists every label of the project, in groups:

- One group per deck, in the order of their names. In each group, one entry per key that has a label, in the order of
  their texts. The hint on the right, "Slot 3" for example, is the position of the key, counted from the top left, row
  by row. This is not the number shown on the key in the deck, which counts from the bottom left (see
  [Decks](decks.md#the-size-of-a-deck)).
- **Library (Unused)** for the labels that are on no key you can see.

Tick a label to print it, untick it to leave it off. The tick box of a group ticks or unticks all labels in it; it shows
a dash when only some are ticked. Two decks with the same name share one group. A label that is on three keys has
three entries, and is printed as often as you tick it. The ticks are saved with the project: the next time, the print
view opens with the same labels ticked.

A deck's group lists only the keys you can see. A label that was hidden when the deck was made smaller is not in it;
if it is on no other key, it is under **Library (Unused)**. See [Decks](decks.md#the-size-of-a-deck).

If no label is ticked when you open the print view, the app ticks the labels of the deck you were looking at.

## Arrange the sheet

The sheet in the middle shows the labels at their place on the paper. A newly ticked label goes into the first free
place, counted row by row from the top left. The labels sit side by side without a gap, so two neighbors share one cut
line.

- **Move a label:** drag it to another place. If the place is taken, the two labels swap.
- **Move several labels:** drag a box around them, starting on the empty sheet, or hold Shift and drag a box to add
  labels to those already selected. Then drag one of the selected labels: the others keep their distance to it. A
  label that would land outside the sheet stays where it was. Drop several labels only onto free places: a label that
  was already in one of those places leaves the sheet. To get it back, tick or untick any label, or open the print view
  again: it then goes into the first free place.
- **Zoom:** turn the mouse wheel over the sheet.
- **Pan:** drag with the middle mouse button, or hold Space and drag.

## Print Settings

**Paper Format**
:   **A4 (Portrait)**, **A4 (Landscape)** or **US Letter**. The grid on the sheet shows the places;
    [Sizes](../reference/sizes.md#labels-per-sheet) has how many labels fit.

**Printer Hardware Top Margin (mm)**
:   Moves all labels down, from 0 to 50 mm. Most printers can't print at the very edge of the paper. If your printer
    leaves off the top of the first row, increase this by a few millimeters. The rows at the bottom move down too, and
    the last row can fall off the sheet.

## Print

Click **Print** at the bottom right. The print dialog of your browser opens. Check two settings in it:

- **Paper size:** the same as **Paper Format** in the app. The yellow box above the button reminds you of it.
- **Scale:** 100 %, also called "Actual size". "Fit to page" shrinks the labels, and they no longer fit the keys.

- **Margins:** choose None, if the dialog offers margins. The app sets the margins of the page to zero, and the labels
  start 5 mm from the top left edge of the paper (plus the **Printer Hardware Top Margin**).
- **Headers and footers:** if the dialog offers them, turn them off.

The print holds only the labels and their cut lines, not the rest of the app. **Material** in Project Settings doesn't
change the print.

Each label is printed with a thin dashed line along its edge. Two neighbors share one line. Cut through the middle of
each line: a 14 × 14 mm label then fits the keycap of a LocalDeck. [Cutting the labels](../guides/cutting.md) shows how.

!!! tip "Print a test on paper first"
    Film is expensive. Print the sheet on plain paper first, hold it against a keycap, and check that the size and the
    position are right. [Printing on overhead film](../guides/overhead-film.md) says which film to buy.
