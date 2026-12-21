<script setup>
// The keycap around the label, from the light in its clear walls to the gloss of its cover. The classes of
// LabelPreview.vue (material, dark room) and its --led-… and --p2d-… variables decide how the layers look
</script>

<template>
  <div class="cap-wall-glow"></div>
  <div class="wall-hotspot"></div>
  <div class="insert-base"></div>
  <div class="diffused-led-glow"></div>
  <div class="keycap-led-glow"></div>
  <div class="plastic-cap"></div>
</template>

<style scoped>
/* LED light carried through the clear walls: saturated at the bottom, paler at the top */
.cap-wall-glow {
  position: absolute;
  inset: 0;
  border-radius: 6px;
  background: linear-gradient(
    to top,
    var(--led-color) 0%,
    color-mix(in srgb, var(--led-color) 80%, #fff) 35%,
    color-mix(in srgb, var(--led-color) 40%, transparent) 100%
  );
  opacity: calc(var(--led-level) * 0.85);
  pointer-events: none;
}
.is-dark-room .cap-wall-glow {
  opacity: var(--led-level);
}

/* The LED itself, seen through the bottom wall */
.wall-hotspot {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 30% 14% at 50% 100%,
    #fff 0%,
    color-mix(in srgb, var(--led-color) 60%, #fff) 40%,
    transparent 100%
  );
  opacity: var(--led-level);
  mix-blend-mode: screen;
  pointer-events: none;
}

/* What is behind the label: the paper itself, or for film the clear keycap base */
.insert-base {
  position: absolute;
  inset: 2mm;
  border-radius: 2px;
  background: #f2f2f0;
  pointer-events: none;
}

/* Paper covers the insert with its own matte, slightly warm white */
.material-thin-paper .insert-base {
  background: #f4f2ed;
}
.material-thick-paper .insert-base {
  background: #f3f0e9;
}

/* Dark room: the insert is lit only from behind by the LED */
.is-dark-room .insert-base {
  /* Less light gets through paper, and what does is scattered closer to white */
  background: color-mix(in srgb, var(--led-color) calc(var(--p2d-translucency) * 30%), #fff);
  filter: brightness(
    min(1.2, calc(0.04 + var(--led-level) * (0.2 + 0.75 * var(--p2d-translucency))))
  );
}

/*
 * Film has no backing: behind the print is the clear keycap base, so the lit
 * walls and the room show through, dimmed a little by the frosted plastic and
 * the switch below.
 */
.keycap-outer.material-transparent .insert-base {
  background: rgba(216, 218, 221, 0.55);
  filter: none;
}
.keycap-outer.material-transparent.is-dark-room .insert-base {
  background: rgba(8, 8, 10, 0.6);
}

/*
 * LED light passing through the label. The switch stem blocks the direct path
 * to the upper part, so mainly the lower part is tinted. Paper scatters the
 * light further up, but lets less through.
 */
.diffused-led-glow {
  position: absolute;
  inset: 2mm;
  border-radius: 2px;
  background: radial-gradient(
    ellipse calc(80% + var(--p2d-falloff) * 2%) calc(50% + var(--p2d-falloff) * 2%) at 50% 100%,
    var(--led-color) 0%,
    color-mix(in srgb, var(--led-color) 35%, transparent) 55%,
    transparent 100%
  );
  pointer-events: none;
  opacity: calc(var(--led-level) * var(--p2d-translucency) * 0.85);
  filter: blur(calc(var(--p2d-falloff) * 0.5px));
}

/* Through film the light reaches the label's side edges and up past the text */
.keycap-outer.material-transparent .diffused-led-glow {
  background: radial-gradient(
    ellipse calc(120% + var(--p2d-falloff) * 2%) calc(72% + var(--p2d-falloff) * 2%) at 50% 100%,
    var(--led-color) 0%,
    color-mix(in srgb, var(--led-color) 55%, transparent) 50%,
    transparent 100%
  );
}

/* LED glare at the bottom edge of the label: visible through film, mostly hidden by paper */
.keycap-led-glow {
  position: absolute;
  inset: 2mm;
  background: radial-gradient(
    ellipse 40% 16% at 50% 100%,
    #fff 0%,
    var(--led-color) 45%,
    transparent 100%
  );
  opacity: calc(var(--led-level) * var(--p2d-translucency) * var(--p2d-translucency) * 0.8);
  mix-blend-mode: screen;
  pointer-events: none;
}

/* The insert, its tint and glare sit just below the label */
.insert-base,
.diffused-led-glow,
.keycap-led-glow {
  z-index: 1;
}

/* Bevel and gloss of the clear cover */
.plastic-cap {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
  border-radius: 5px;

  border-style: solid;
  border-width: 2mm;
  border-top-color: rgba(255, 255, 255, 0.35);
  border-bottom-color: rgba(0, 0, 0, 0.12);
  border-left-color: rgba(255, 255, 255, 0.12);
  border-right-color: rgba(0, 0, 0, 0.06);

  background: linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0) 40%);
  background-clip: padding-box;
}
.is-dark-room .plastic-cap {
  border-top-color: rgba(255, 255, 255, 0.12);
  border-left-color: rgba(255, 255, 255, 0.05);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 40%);
  background-clip: padding-box;
}

/* The flat top lip of the cover around the label window, and the window's recess edge */
.plastic-cap::after {
  content: '';
  position: absolute;
  inset: -1mm;
  /* Outer radius minus the 1mm lip leaves the label window slightly rounded */
  border-radius: 1.6mm;
  border: 1mm solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.25) inset,
    0 0.4mm 0.6mm rgba(0, 0, 0, 0.12) inset;
}
.is-dark-room .plastic-cap::after {
  border-color: rgba(255, 255, 255, 0.04);
  box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.5) inset;
}
</style>
