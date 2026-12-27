# Project file

**Export** saves the project as a JSON file, `localdeck_labels.json`, and the app keeps the same content in the
storage of the browser. This page describes it, for those who want to read or generate such a file. To use the file,
see [Saving and loading](../usage/saving.md).

A short example, with one deck and one label:

```json
{
  "version": 4,
  "decks": [
    { "id": "default", "name": "Main Deck", "width": 6, "height": 4, "slots": { "0": "k3x9a1b2c" } }
  ],
  "activeDeckId": "default",
  "width": 14,
  "height": 14,
  "material": "transparent",
  "globalTextSize": 10,
  "globalTextColor": "#000000",
  "labels": [
    {
      "id": "k3x9a1b2c",
      "text": "Lights",
      "textSize": null,
      "textColor": null,
      "icon": "mdi:lightbulb",
      "iconSize": null,
      "iconColor": null,
      "image": null,
      "lightColor": null,
      "lightBrightness": null,
      "lightEffect": null
    }
  ],
  "icons": {
    "mdi:lightbulb": { "body": "<path fill=\"currentColor\" d=\"M12 2a7 7…\"/>", "width": 24, "height": 24 }
  }
}
```

`decks` holds one deck with 6 × 4 keys, and its `slots` put the label `k3x9a1b2c` on the first key. `labels` holds that
label. A file the app exports has all settings; a setting that is missing in an imported file keeps the value it had in
the app.

The app repairs a file with mistakes while it loads it, instead of refusing it:

- A setting with a value of the wrong kind, such as text where a number belongs, is left out, as if it were missing.
- A deck gets 1 to 24 columns and rows, and 6 × 4 if its size is no number.
- A key that names no label of the file is empty.
- A label without an `id`, or with the `id` of a label before it, gets a new one.
- A deck without an `id`, or with the `id` of a deck before it, gets a new one. An `activeDeckId` that names no deck
  shows the first deck.

## Top level

| Key | Meaning |
|---|---|
| `version` | The version of the format, 4 at the moment. The app updates an older file while it loads it. |
| `decks` | The decks, see [Decks](#decks). |
| `activeDeckId` | The `id` of the deck shown. |
| `labels` | The labels, in the order of the label library, see [Labels](#labels). |
| `icons` | The drawings of the icons on the labels, see [Icons](#icons). |
| `width`, `height` | The size of the labels in mm. |
| `material` | `transparent`, `thin-paper` or `thick-paper`. |
| `globalTextSize`, `globalTextColor`, `globalIconSize`, `globalIconColor`, `globalIconFlatten`, `globalBackgroundColor` | The [default styles](../usage/project-settings.md#default-label-styles). |
| `globalLightColor`, `globalLightBrightness`, `globalLightEffect` | The [light of all keys](../usage/backlight-preview.md#the-light-of-all-keys). The effect is `static`, `breathing` or `rainbow`. |
| `darkRoom` | `true` at night in the [backlight preview](../usage/backlight-preview.md#day-and-night). |
| `preview2dLedIntensity`, `preview2dTranslucency`, `preview2dFalloff` | The [2D Render Settings](../usage/backlight-preview.md#2d-render-settings); `preview2dFalloff` is **Diffusion**. |
| `printFormat` | `A4`, `A4-L` (A4 landscape) or `Letter`. |
| `printOffsetY` | The top margin of the print, in mm. |
| `selectedPrintIds` | The labels ticked for printing, see [Print entries](#print-entries). |
| `printGrid` | The places on the sheet, row by row from the top left: a print entry or `null` for a free place. |
| `selectedId` | The `id` of the selected label. |
| `zoomLevel`, `deckPanelHeight`, `globalPanelHeight` | The size of the library tiles and the heights of the panels. |

Colors are written as `#rrggbb`, `#rrggbbaa` with opacity, or `transparent`.

## Decks

| Key | Meaning |
|---|---|
| `id` | A name the app gives the deck. |
| `name` | The name shown in the list of decks. |
| `width`, `height` | The number of columns and rows. |
| `slots` | Which label is on which key: the position of the key (`"0"` is the top left key, counted row by row, so not the number that the deck shows on the key) and the `id` of the label. An empty key has no entry. A key hidden because the deck was made smaller counts from `"1000"` on, row by row as if the deck had 24 columns: `"1029"` is column 5 of row 1 (both counted from 0). Older files kept hidden keys right after the visible ones; the app still reads them. |

## Labels

A value of `null`, or a missing key, means that the label uses the default.

| Key | Meaning |
|---|---|
| `id` | A name the app gives the label. |
| `text` | The text; a new line is `\n`. |
| `icon` | An Iconify icon such as `mdi:lightbulb`, or an emoji. |
| `image` | An uploaded picture, as a `data:` URL, or `null`. |
| `textSize`, `textColor` | The text override. |
| `iconSize`, `iconColor` | The icon override. |
| `iconFlatten`, `iconFlipH`, `iconFlipV` | Flatten, and mirror horizontally or vertically. |
| `backgroundColor` | The background override. |
| `textOffsetX`, `textOffsetY`, `iconOffsetX`, `iconOffsetY` | How far the text or the icon was [moved](../usage/labels.md#moving-the-text-or-the-icon). |
| `lightEnabled` | `false` turns the light of this key off. |
| `lightColor`, `lightBrightness`, `lightEffect` | The LED override. |
| `contrast`, `saturation` | The image adjustments in %. |

## Icons

The project keeps the drawing of each icon that is on a label, by its name. So it looks the same without an internet
connection. A file without them is fine: the app then loads the drawings from Iconify.

| Key | Meaning |
|---|---|
| `body` | The drawing, as the SVG code inside of `<svg>`. |
| `width`, `height`, `left`, `top` | The part of the drawing area that the icon fills. |
| `rotate`, `hFlip`, `vFlip` | Quarter turns, and mirroring. |

The app only takes plain shapes from a file. It leaves a drawing out that holds anything else, such as a script, a style
or an animation, and loads the icon from Iconify instead.

## Print entries

A label that is on several keys is printed once per key. So the print list counts entries, not labels:

- `deck-<deck id>-slot-<position>` is the label on that key of that deck,
- `unused-<label id>` is a label that is on no key.
