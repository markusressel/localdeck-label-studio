# Designing labels

A label has an icon, an emoji or a picture at the top and a text below it. Everything else, such as the size and color
of the text, comes from the [default styles](project-settings.md#default-label-styles) of the project, unless the label
sets it for itself. Such a setting of one label is an override.

![Edit Label with the label "Thermostat": the icon at the top, then its text, background, LED and adjustments](../images/label-editor.png){ .screenshot }

To change a label, click it in the deck or in the label library. **Edit Label** on the right then shows it, and every
change shows at once on all keys that carry this label. A frame and a pencil mark what you selected: the key you
clicked, or, after a click in the label library, every key of the deck that carries the label.

## The label library

The label library below the deck holds all labels of the project. A label in it can be on one key, on several keys, on
keys of several decks, or on no key at all. A green frame marks the labels that are on a key of the deck you are looking
at.

- **Add a label:** click an empty key of the deck, and the new label is on that key. Or click **New Label** above the
  library: the label is then on no key yet, and you can drag it onto one, as [Decks](decks.md#put-labels-on-keys)
  explains. The new label is selected, reads "New Label" and has a house icon. Type at once to give it its own text.
- **Find a label:** type into **Search labels...**. The library then shows only the labels whose text or icon name
  contains what you typed. Esc empties the field.
- **Change the order:** drag a label onto another label in the library. It takes that label's place.
- **Change the size of the tiles:** use the slider with the magnifiers on the right, from 1x to 6x.
- **Copy a label:** select it and click the copy icon at the top right of **Edit Label**. The copy lands in the library
  next to the original, on no key, and from then on it changes on its own.
- **Delete a label:** select it and click **Delete Label** at the bottom of **Edit Label**. This removes the label from
  the project, from every key of every deck. [Undo](saving.md#undo-and-redo) brings it back.

To take a label off a key but keep it in the library, see [Decks](decks.md#take-a-label-off-a-key).

## Icon, emoji or picture

The section **Icon / Image** sets what the label shows above its text.

### Icons and emoji

The field under **Icon / Image** is both the name of the icon and its search field: it shows the name of the current
icon, such as `mdi:lightbulb`. Empty it and type what you look for, in English, for example `light` or `door`. A list
opens with matching emoji at the top and matching icons below it. Click one to use it. Without a search text, the list
shows a few common emoji and icons.

A search word such as `lamp` doesn't change the label: it keeps its icon until you click an entry in the list. If you
click somewhere else instead, or press ++esc++, the list closes and the field shows the name of the label's icon again. Emptying the
field removes the icon from the label.

The icons come from [Iconify](https://icon-sets.iconify.design/), which collects Material Design Icons and many more
icon sets. Each icon has a name of its set and the icon, such as `mdi:lightbulb` (`mdi` is Material Design Icons). You
can also type or paste such a name into the field directly: the label uses it as soon as it has this form. Emoji can be
pasted, or typed as a short code between colons, such as `:fire:`, which becomes 🔥.

!!! note "Emoji look like the emoji of your computer"
    Icons are drawings that look the same everywhere. Emoji are characters, and each operating system draws them in its
    own style. The printed emoji look like the emoji of the computer you print from.

The icon search needs an internet connection, and the app says so when it can't reach Iconify: see
[Privacy](../reference/privacy.md). An icon that you chose is saved in the project and needs no connection any more.

### Size and color of the icon

By default an icon has the size and color of the [default styles](project-settings.md#default-label-styles). To change
them for this label, click **Override Size/Color** next to the large icon. This shows:

- the size in pixels (10 to 64, see [Sizes](../reference/sizes.md#text-and-icon-sizes) for millimeters) and the color
  of the icon,
- **Flatten to solid silhouette**, which draws a colorful emoji or icon as a plain shape in the icon color,
- **Flip Horizontal** and **Flip Vertical**, which mirror the icon or the picture.

The **×** button ends the override: the icon takes the size and color of the default styles again, and Flatten and the
flips are turned off (Flatten follows the default styles again). While Flatten or a flip is on, the override stays
open, so you always see their switches.

### Your own picture

Click **Or upload custom image** and choose a picture file from your computer, in any format your browser shows, such
as PNG, JPEG or SVG. The picture replaces the icon on the
label and fills the space above the text, keeping its proportions. A picture with a transparent background (a PNG, for
example) looks best. **Remove** under the button takes the picture off, and the label shows its icon again.

The app makes a large picture smaller before it keeps it: its longer side becomes 512 pixels. A label is about 14 mm
wide, so that is still about 900 dots per inch, plenty for a print. A photo from a phone, for example, shrinks from several MB to
a few dozen KB. A JPEG photo stays a JPEG; other pictures become PNG files, which keep a transparent background. SVG
drawings and pictures of up to 512 pixels are kept as they are.

!!! warning "Use small pictures"
    The picture is saved inside the project, in your browser. Browsers keep only about 5 MB per web site. When the
    project no longer fits, your newest changes are not saved, and the app says so above the deck (see
    [Saving and loading](saving.md#saved-as-you-work)). An SVG drawing is not made smaller, so keep it simple.
    [Export](saving.md#export) the project now and then to keep a copy.

## Text

Type the text of the label into the field under **Label Text**. Enter starts a new line. The text is centered under the
icon, and a word that is too long for the label is broken in the middle: use a shorter word or a smaller text size. Emoji short codes such as `:fire:` also work in
the text.

**Override Global Text Style** gives this label its own text size (6 to 32 pixels) and text color. Without the tick,
the label uses the [default styles](project-settings.md#default-label-styles).

## Moving the text or the icon

The icon and the text sit centered on the label. A picture can't be moved. To move the icon or the text, hold Ctrl (Cmd
on a Mac) and drag it, in the deck or in the label library. Close to the middle, it snaps to the center line. Without
Ctrl, a drag moves the whole label to another key. See [Keyboard and mouse](../reference/keyboard-and-mouse.md).

After a move, **Reset Pos** appears next to **Icon / Image** or **Label Text**. It puts the icon or the text back into
the middle.

## Background

**Override Global Background** gives this label a background color of its own. Once it is ticked, **Invert (Black)**
appears. It makes the background black, and sets the icon and the text color of this label to white. Printers print no
white, so on film the white symbol stays clear and lights up: see
[Printing on overhead film](../guides/overhead-film.md#light-symbols-on-a-dark-label).

**Invert (Black)** is not a switch. Unticking **Override Global Background** takes the black off, but the white icon
and text stay; untick **Override Global Text Style** and end the icon override to take them off too. For all labels at once, click
**Light on black** in the [default styles](project-settings.md#default-label-styles) instead.

## Transparent colors

Each color picker offers **Transparent**, the checkered field at the start of its presets, and a slider for how opaque a
color is. A transparent text or icon is not just invisible: it cuts its shape out of the label's background. On a
black background, a transparent text leaves the letters clear, so on film the light of the key shines through them.

## LED Backlight

The switch next to **LED Backlight** turns the light of this key on or off in the [backlight
preview](backlight-preview.md). **Custom Override LED** gives the key its own brightness, color and effect, instead of
the [light set at the top of the deck](backlight-preview.md#the-light-of-all-keys). The round arrow next to it sets
this key's own light back to its starting values, green at 80 %, **Static**; to use the light of the deck again,
untick **Custom Override LED**.

These settings only change the picture in the app. The real LEDs are set on the LocalDeck itself.

## Image Adjustments

**Contrast (%)** and **Saturation (%)** (0 to 200 %, 100 % changes nothing) change the whole label: the icon or picture, the
text and the background. They also change the print.
