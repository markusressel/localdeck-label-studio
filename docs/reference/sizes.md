# Sizes

## Labels

A label is 14 × 14 mm by default. That fits the relegendable keycaps of the LocalDeck (Cherry MX size) once the
dashed cut line is cut away. **Width (mm)** and **Height (mm)** in
[Project settings](../usage/project-settings.md#label-properties) change it for all labels, from 1 to 100 mm in steps of
0.1 mm.

## The sheet

- The labels start 5 mm from the left and the top edge of the paper, plus the
  [top margin](../usage/printing.md#print-settings) of the print settings.
- They sit side by side without a gap, row by row.
- The dashed cut line is 0.5 pt (about 0.18 mm) wide and lies on the inner side of the edge of a label. Two neighbors
  share one line: it is drawn only once, inside the label to the left or above.

## Labels per sheet

The app leaves 5 mm free on each side of the paper and fills the rest with whole labels. With 14 × 14 mm labels:

| Paper Format | Paper size | Columns × rows | Labels |
|---|---|---|---|
| A4 (Portrait) | 210 × 297 mm | 14 × 20 | 280 |
| A4 (Landscape) | 297 × 210 mm | 20 × 14 | 280 |
| US Letter | 215.9 × 279.4 mm | 14 × 19 | 266 |

For another label size: columns = (paper width − 10 mm) ÷ label width, rows = (paper height − 10 mm − top margin) ÷
label height, each rounded down. The [top margin](../usage/printing.md#print-settings) of the print settings is 0 mm by
default. With 14 mm labels on A4, up to 7 mm of it keep all 20 rows.

## Text and icon sizes

Text and icon sizes are pixels of the screen, as browsers print them: 96 pixels make an inch, so one pixel is about
0.26 mm. The size is the size of the font or the icon, not of a single letter.

| Size | On paper |
|---|---|
| 10 px (default text) | 2.6 mm |
| 24 px (default icon) | 6.4 mm |
