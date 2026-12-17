# Printing on overhead film

Clear overhead projector film gives the best labels: the LED of the key shines through it as through the clear cap,
and wherever nothing is printed, the film stays clear. This guide covers the film to buy, the label design that suits
film, and the print.

## Choose the film for your printer

Film is made either for laser printers or for inkjet printers, and the two don't swap:

- Inkjet film can melt in the hot fuser of a laser printer and damage the printer.
- Inkjet ink doesn't dry on laser film; it smears.

<div class="materials" markdown>

<figure markdown>
![Pack of A4 overhead projector film for laser printers](../images/materials/overhead-film-laser.jpg)
<figcaption markdown>
**Laser printer: overhead film.** For example ELES VIDA "Overheadfolie Premium", A4, 0.11 mm, 100 sheets
([Amazon](https://www.amazon.de/dp/B092KHJ383)). The best result: very clear and sharp.
</figcaption>
</figure>

<figure markdown>
![Pack of A4 inkjet transparency film](../images/materials/overhead-film-inkjet.jpg)
<figcaption markdown>
**Inkjet printer: transparency film.** For example PPD "Inkjet OHP Transparency Film" PPD-34, A4, 150 µm, 20 sheets
([Amazon](https://www.amazon.de/dp/B00PFW935Q)). Works, but is less clear and less sharp than laser film.
</figcaption>
</figure>

</div>

Product images are © their manufacturers and are shown only to identify the products.

Inkjet film has a coated side for the ink. Its pack says which side that is and how to put the film into the printer.

## Design for film

Set **Material** in [Project settings](../usage/project-settings.md#label-properties) to **Transparent Film**. The
[backlight preview](../usage/backlight-preview.md) then shows how the light comes through. It changes only the preview,
not the print. Switch the room to [night](../usage/backlight-preview.md#day-and-night) to see the labels as they look
in the dark.

A printer can't print white. White, and anything transparent, stays clear on the film. That gives two kinds of label:

### Dark symbols on a clear label

The default: black text and icon, no background. In a bright room the black symbol is easy to read; with the LED on,
the whole key lights up around it.

### Light symbols on a dark label

In [Edit Label](../usage/labels.md#background), under **Background**, tick **Override Global Background** and click
**Invert (Black)**. The background turns black and the symbol white. On film, the white part stays clear, so only the
symbol lights up. Toner and ink let a little light through the black.

For all labels at once, set the [default styles](../usage/project-settings.md#default-label-styles) instead: a black
**Background Color** and a white **Text Color** and **Icon Color**. Colorful emoji keep their colors and print in
color; **Flatten icons to solid silhouette** turns them into plain shapes.

A transparent text or icon color also cuts the symbol out of a colored background, so the light shines through it. See
[Transparent colors](../usage/labels.md#transparent-colors).

## Print

1. Print the sheet on plain paper first, as [Printing](../usage/printing.md#print) explains, and check the size and
   the position of the labels against a keycap. If the printer cuts off the top row, raise the
   [top margin](../usage/printing.md#print-settings).
2. Put one sheet of film into the printer.
3. Print again. In the print dialog, choose the same paper size as in the app and a scale of 100 %, as
   [Printing](../usage/printing.md#print) explains. If the printer has a paper type setting, choose transparency or
   film, if it offers one.
4. Let inkjet film dry before you touch the print. Its pack says how long.

Then cut the labels: see [Cutting the labels](cutting.md).
