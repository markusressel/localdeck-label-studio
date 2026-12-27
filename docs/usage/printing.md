# Printing

**Print** in the header opens the print view. In it you choose which labels to print, arrange them on the sheet and
print the sheet. **Close Print** in the header, **Cancel** at the bottom right, or the Esc key closes it again.

![The print view: the labels to print on the left, the sheet in the middle, the print settings on the right](../images/print-view.png){ .screenshot }

## Choose the labels

**Labels to Print** on the left lists every label of the project, in groups:

- One group per deck, in the order of their names. In each group, one entry per key that has a label, in the order of
  their texts. The hint on the right, "Slot 3" for example, is the number that the deck shows on the key: 1 is the
  bottom left key (see [Decks](decks.md#the-size-of-a-deck)).
- **Library (Unused)** for the labels that are on no key you can see.

Tick a label to print it, untick it to leave it off. The tick box of a group ticks or unticks all labels in it; it shows
a dash when only some are ticked. A label that is on three keys has three entries, and is printed as often as you tick
it. The ticks are saved with the project: the next time, the print view opens with the same labels ticked.

A tick belongs to its key. When the key loses its label, the tick goes too: for example when you delete the label, move
it to another key or delete the deck. A label that you put on that key later is not ticked.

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
  label that would land outside the sheet stays where it was. If one of the labels would land on a place where another
  label stays, for example one that is not selected, nothing moves and no label is lost: drag them to free places
  instead.
- **Zoom:** turn the mouse wheel over the sheet.
- **Pan:** drag with the middle mouse button, or hold Space and drag.

## Print Settings

**Paper Format**
:   **A4 (Portrait)**, **A4 (Landscape)** or **US Letter**. The grid on the sheet shows the places;
    [Sizes](../reference/sizes.md#labels-per-sheet) has how many labels fit.

**Printer Hardware Top Margin (mm)**
:   Moves all labels down, from 0 to 50 mm. Most printers can't print at the very edge of the paper. If your printer
    leaves off the top of the first row, increase this by a few millimeters. All rows move down. A row that no longer
    fits above the 5 mm margin at the bottom leaves the sheet; its labels move to free places, if there are any.

## Labels that don't fit

The sheet has room for a fixed number of labels, see [Sizes](../reference/sizes.md#labels-per-sheet). If you tick more,
or the sheet gets smaller because you choose another **Paper Format** or a bigger top margin, the labels without a place
are not printed. A red box above the **Print** button says how many: "2 ticked labels don't fit on the sheet and won't
be printed." Untick labels, or choose a bigger **Paper Format**. To print the rest on a second sheet, untick the printed
labels after printing: the others move onto the sheet.

## Print

Click **Print** at the bottom right. The print dialog of your browser opens. Check these settings in it:

- **Paper size:** the same as **Paper Format** in the app. The app asks the browser for this size. Some browsers choose
  it by themselves, others keep the size that is set in the dialog. The yellow box above the button reminds you of it.
- **Scale:** 100 %, also called "Actual size". "Fit to page" shrinks the labels, and they no longer fit the keys.
- **Margins:** choose None, if the dialog offers margins. The app sets the margins of the page to zero, and the labels
  start 5 mm from the top left edge of the paper (plus the **Printer Hardware Top Margin**).
- **Headers and footers:** if the dialog offers them, turn them off.

!!! warning "When the paper doesn't match the Paper Format"
    Say you chose **A4 (Portrait)** in the app, but the print dialog or the printer uses US Letter paper. Depending on
    the printer, one of two things happens:

    - The printer shrinks the page to fit the paper. The labels come out a few percent too small for the keys.
    - The printer prints at full size and leaves off what doesn't fit on the paper. US Letter is 17.6 mm shorter than
      A4, so with 14 mm labels the bottom row is missing.

    Choose the same size in the app, in the dialog and in the printer, and print a test on paper first.

If a red box above the button says that icons are missing on the print, the app could not load them. Check your internet
connection and reload the page, or choose other icons for the labels.

The print holds only the labels and their cut lines, not the rest of the app. **Material** in Project Settings doesn't
change the print.

Each label is printed with a thin dashed line along its edge. Two neighbors share one line. Cut through the middle of
each line: a 14 × 14 mm label then fits the keycap of a LocalDeck. [Cutting the labels](../guides/cutting.md) shows how.

!!! tip "Print a test on paper first"
    Film is expensive. Print the sheet on plain paper first, hold it against a keycap, and check that the size and the
    position are right. [Printing on overhead film](../guides/overhead-film.md) says which film to buy.
