# Backlight preview

Each key of a LocalDeck has an LED below it, and its light shines through the clear keycap and the label. The deck in
the app shows this light, so you can judge a label before you print it: a dark symbol on film, for example, stands out
in a bright room but looks different at night.

![The deck at night: the green LEDs light the keys, one key glows purple with its own LED color](../images/deck-night.png){ .screenshot }

!!! note "Only a picture"
    These settings only change the picture in the app. The app doesn't connect to your LocalDeck: its real LEDs are
    set on the device, for example in Home Assistant.

## The light of all keys

The bar at the top of the deck sets the light of all keys:

- The **color** circle sets the LED color. The default is green.
- The **slider** sets the brightness, from 0 to 100 %. The default is 80 %.
- The **effect** is **Static** (a steady light), **Breathing** (the light fades in and out) or **Rainbow** (the color
  runs through all colors).

A label can have a light of its own: see [Designing labels](labels.md#led-backlight). There you can also turn the light
of one key off.

## Day and night

The sun icon left of the light settings switches the room between day and night. By day, the room light falls on the
keys; at night, only the LEDs light them, which shows best how much light gets through a label.

## Material

The [material](project-settings.md#label-properties) of the labels changes how much of the light gets through them in
the picture: transparent film lets the most light through and keeps the LED visible as a bright spot, thick paper the
least, and it spreads the light.

## 2D Render Settings

The gear at the top right of the deck opens the **2D Render Settings**, three numbers that fine-tune the picture:

**LED Intensity (0-2)**
:   Scales the light of every LED: on the walls of the cap, on the label and the glow on the case. 1 is the normal
    level.

**Translucency**
:   How much LED light passes through the label, from 0 to 1.

**Diffusion (px)**
:   How far the label spreads the light, from 0 to 20.

Choosing a material sets **Translucency** and **Diffusion** to the values of that material:

| Material | Translucency | Diffusion |
|---|---|---|
| Transparent Film | 1 | 0 |
| Thin Paper | 0.5 | 4 |
| Thick Paper | 0.2 | 8 |
