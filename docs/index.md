# LocalDeck Label Studio

LocalDeck Label Studio is a free web app for the labels of a
[LocalDeck](https://www.mylocalbytes.com/products/localdeck-set), the macro pad with 24 keys by LocalBytes. Its keycaps
open: under a clear cover sits a white base, and a small printed label fits between them. In the app you design these labels with text, icons, emoji or your own pictures,
see how they look when the keys light up, and print them on a sheet with cut lines.

[Open the app](https://markusressel.github.io/localdeck-label-studio/){ .md-button .md-button--primary }
[Get started](getting-started.md){ .md-button }

![The app with a deck of 24 labels in the middle, the label library below it and the settings on the right](images/screenshot.png){ .screenshot }

## What it does

- **Design labels.** Each label has a text, an icon from [Iconify](https://icon-sets.iconify.design/) (Material Design
  Icons and many more icon sets), an emoji or an uploaded picture. All labels share one size and
  [default colors](usage/project-settings.md#default-label-styles), and any single label can have
  [its own](usage/labels.md).
- **Lay out your deck.** You drag the labels onto the keys of a deck, a picture of your LocalDeck. One project can hold
  [several decks](usage/decks.md), for example [one per room](guides/room-deck.md).
- **See them lit.** The deck shows how the labels look with the LEDs of the keys on, in a bright room and
  [in a dark one](usage/backlight-preview.md#day-and-night).
- **Print them.** You choose the labels to print and arrange them on an A4 or US Letter sheet, up to
  [280 labels](reference/sizes.md#labels-per-sheet) on one sheet. The app prints them at their exact size
  (14 × 14 mm by default) with dashed cut lines, where the app shows them on the sheet.

There is no account, and your labels stay on your computer: the app saves them in your browser as you go, and you can
[save them to a file](usage/saving.md#export). The app needs an internet connection to load the app and its icons. See
[Privacy](reference/privacy.md) for the details.

LocalDeck Label Studio is an independent open-source project, not a product of LocalBytes.

!!! note "The app does not talk to your LocalDeck"
    The app makes the paper labels. It doesn't configure the keys or the LEDs of the device: the LED colors in the app
    only show how a label will look. To set up the LocalDeck itself, use Home Assistant or the
    [official LocalDeck Configurator](https://blog.mylocalbytes.com/tools/localdeck-configurator) of LocalBytes.

## What you need

- A LocalDeck, or any keyboard with relegendable keycaps for Cherry MX switches.
- A printer and a sheet of clear overhead projector film or paper. Film looks best, because the light of the key
  shines through it: [Printing on overhead film](guides/overhead-film.md) says which film fits your printer.
- Something to cut with. A paper trimmer gives the straightest cuts: see [Cutting the labels](guides/cutting.md).
- A computer with a current browser and a mouse or touchpad. Phones and tablets are not a good fit. See
  [Browsers](reference/browsers.md).

## Where to go next

- [Getting started](getting-started.md) takes you from the first start of the app to labels in your keys.
- [Using the app](usage/index.md) explains every part of the app.
- The guides each reach one goal: [printing on overhead film](guides/overhead-film.md),
  [cutting the labels](guides/cutting.md), [a deck for one room](guides/room-deck.md) and
  [backing up your labels](guides/backup.md).
