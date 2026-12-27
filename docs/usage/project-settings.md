# Project settings

**Project Settings** at the top right hold what all labels of the project share. When a label is selected, the panel
shares its space with **Edit Label**: scroll the panel, or drag the bar between them down, to reach **LocalDeck
Hardware** at its end.

![Project Settings: Label Properties, Default Label Styles and LocalDeck Hardware](../images/project-settings.png){ .screenshot }

## Label Properties

**Width (mm)** and **Height (mm)**
:   The size of every label, as printed, from 1 to 100 mm. The default of 14 × 14 mm fits the relegendable keycaps of
    the LocalDeck once it is [cut out](../guides/cutting.md). [Sizes](../reference/sizes.md) shows how many labels fit on a
    sheet.

**Material**
:   What you print on: **Transparent Film**, **Thin Paper** or **Thick Paper**. It changes how much light the
    [backlight preview](backlight-preview.md) lets through the labels, and how the empty sheet looks in the print view.
    It doesn't change the print itself.

## Default Label Styles

These are the default styles. Every label uses them, unless you change a setting for that one label in
[Edit Label](labels.md). To give all labels the same look, change it here instead of in each label.

Two buttons set the colors of the text, the icon and the background with one click:

- **Dark on clear** gives black symbols on a clear label. The whole key lights up around them. This is the default.
- **Light on black** gives white symbols on a black label. A printer can't print white, so on film the symbols stay
  clear, and only they light up: see [Printing on overhead film](../guides/overhead-film.md#light-symbols-on-a-dark-label).

A label with colors of its own keeps them. The other settings:

| Setting | Default | What it sets |
|---|---|---|
| **Text Size (px)** | 10 | The size of the text, from 6 to 32 pixels. |
| **Text Color** | black | The color of the text. |
| **Icon Size (px)** | 24 | The size of the icon or emoji, from 10 to 64 pixels. |
| **Icon Color** | black | The color of the icon. Emoji keep their own colors, unless they are flattened. |
| **Background Color** | transparent | The color of the label around the icon and the text. |
| **Flatten icons to solid silhouette** | off | Draws colorful emoji and icons as plain shapes in the icon color. |

The sizes are pixels of the screen. On paper, one pixel is about a quarter of a millimeter: see
[Sizes](../reference/sizes.md#text-and-icon-sizes).

## LocalDeck Hardware

**Grid Columns** and **Grid Rows**
:   The number of keys of the deck you are looking at, from 1 to 24 each. Unlike the other settings here, they belong to
    one deck. See [Decks](decks.md#the-size-of-a-deck) before you change them on a deck with labels.

## Number fields

The number fields have arrows above and below the number. You can also type a number, or click the
field and turn the mouse wheel over it.

Each field has a smallest and a largest number. When you type a number outside of them, the field takes the nearest
allowed number as soon as you click elsewhere: a **Width** of 0 becomes 1. When you empty **Width**, **Height**, **Grid
Columns** or **Grid Rows** and click elsewhere, the field goes back to its number from before.
