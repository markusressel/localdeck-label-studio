<p align="center">
  <img src="docs/images/logo.svg" width="96" alt="LocalDeck Label Studio icon">
</p>

<h1 align="center">LocalDeck Label Studio</h1>

<p align="center">
  <a href="https://github.com/markusressel/localdeck-label-studio/actions/workflows/ci.yml"><img src="https://github.com/markusressel/localdeck-label-studio/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/markusressel/localdeck-label-studio/actions/workflows/deploy.yml"><img src="https://github.com/markusressel/localdeck-label-studio/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/markusressel/localdeck-label-studio" alt="License"></a>
</p>

<p align="center">
  <b><a href="https://markusressel.github.io/localdeck-label-studio/">Open the app</a></b> ·
  <b><a href="https://markusressel.github.io/localdeck-label-studio/docs/">Documentation</a></b>
</p>

A web app for the labels of a [LocalDeck](https://www.mylocalbytes.com/products/localdeck-set), the macro pad with
relegendable Cherry MX keycaps. Lay out your deck, design each label with text, icons, emoji or your own pictures,
see how it looks backlit, and print a sheet of labels at their exact size with cut lines.

Everything runs in your browser. There is no backend and no account, and your work is saved automatically in the
browser.

![LocalDeck Label Studio with a 6×4 deck in the middle, the label library below it and the settings on the right](docs/images/screenshot.png)

## Features

- **Labels** with text, [Iconify](https://icon-sets.iconify.design/) icons (Material Design Icons and many more sets),
  emoji or uploaded pictures. Each label can override the default size, color and background of the project, and
  Ctrl/Cmd+drag moves its text or icon.
- **Decks:** several LocalDecks in one project, each with its own grid of keys. Drag labels from the library onto the
  keys, or use the keyboard; one label can be on several keys.
- **One click for the look of all labels:** dark symbols on clear film, or light symbols on black.
- **Backlight preview** with the LED color, brightness and effect, the label material (film or paper), by day and at
  night.
- **Printing** on A4 or US Letter: choose the labels per deck, arrange them on the sheet, and print them at their exact
  size (14×14 mm by default) with dashed cut lines and without browser margins.
- **Undo and redo** for every change of labels, decks and settings.
- **Saving** in the browser as you work, and export and import of the whole project as a JSON file.

## Printing and cutting

Clear overhead film looks best, and a paper trimmer cuts the labels straight. The documentation has the details:
[which film fits your printer](https://markusressel.github.io/localdeck-label-studio/docs/guides/overhead-film/),
[the print settings](https://markusressel.github.io/localdeck-label-studio/docs/usage/printing/) and
[cutting the labels](https://markusressel.github.io/localdeck-label-studio/docs/guides/cutting/).

## Related

- [LocalDeck](https://www.mylocalbytes.com/products/localdeck-set): the macro pad itself, by LocalBytes.
- [Official LocalDeck Configurator](https://blog.mylocalbytes.com/tools/localdeck-configurator): LocalBytes' own
  configurator. It is less sophisticated, but it supports their official Home Assistant integration, which
  this tool does not.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for running the project locally, the development tasks and how CI and
deployment work, and the [Development](https://markusressel.github.io/localdeck-label-studio/docs/development/) page of
the documentation for the architecture.

## Credits

- Icons: [Iconify](https://iconify.design/)

## License

[GNU Affero General Public License v3.0](LICENSE)
