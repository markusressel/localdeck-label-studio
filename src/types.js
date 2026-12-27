// The shapes that several parts of the app share, as JSDoc types: there is no code in here. A file uses them with
// /** @import { Label } from '../types.js' */
// A type that only one file needs stays in that file.

/**
 * How a label looks. The project has a default for each of these; globalStyle of the store holds them.
 *
 * @typedef {object} LabelStyle
 * @property {number} textSize - in px
 * @property {string} textColor
 * @property {number} iconSize - in px
 * @property {string} iconColor
 * @property {boolean} iconFlatten - draws the icon as a silhouette in its color
 * @property {string} backgroundColor
 * @property {string} lightColor
 * @property {number} lightBrightness - 0 to 100
 * @property {string} lightEffect - see utils/lightEffects.js
 */

/**
 * The look of all labels: a dark symbol on a clear label, or a light one on black.
 *
 * @typedef {'dark' | 'light'} Look
 */

/**
 * The style a label sets itself. A missing or null value means that it uses the default.
 *
 * @typedef {{ [K in keyof LabelStyle]?: LabelStyle[K] | null }} StyleOverrides
 */

/**
 * @typedef {object} LabelContent
 * @property {string} id
 * @property {string} [text]
 * @property {string} [icon] - the name of an Iconify icon, or an emoji
 * @property {string | null} [image] - an uploaded picture as a data URL, shown instead of the icon
 * @property {boolean} [iconFlipH]
 * @property {boolean} [iconFlipV]
 * @property {number} [textOffsetX] - in px, as all offsets
 * @property {number} [textOffsetY]
 * @property {number} [iconOffsetX]
 * @property {number} [iconOffsetY]
 * @property {boolean} [lightEnabled] - only false turns the light of the key off
 * @property {number | null} [contrast] - in percent; null or missing is 100
 * @property {number | null} [saturation] - in percent; null or missing is 100
 */

/** @typedef {LabelContent & StyleOverrides} Label */

/**
 * @typedef {object} Deck
 * @property {string} id
 * @property {string} name
 * @property {number} width - keys per row
 * @property {number} height - rows of keys
 * @property {Record<string, string>} slots - the id of the label by the position of its key; see utils/deck.js
 */

/**
 * A key as the deck shows it.
 *
 * @typedef {object} DeckKey
 * @property {number} index - its position in the slots of the deck
 * @property {Label | null} label - null for an empty key
 * @property {number | null} number - the printed number, see utils/keyNumber.js
 * @property {boolean} isSelected
 */

/**
 * The saved settings, as they are named in the project file (docs/reference/project-file.md).
 *
 * @typedef {object} ProjectSettings
 * @property {number} width - of a label, in mm
 * @property {number} height - of a label, in mm
 * @property {string} material
 * @property {string} globalLightColor
 * @property {number} globalLightBrightness
 * @property {string} globalLightEffect
 * @property {number} globalTextSize
 * @property {string} globalTextColor
 * @property {number} globalIconSize
 * @property {string} globalIconColor
 * @property {boolean} globalIconFlatten
 * @property {string} globalBackgroundColor
 * @property {number} zoomLevel
 * @property {number | null} deckPanelHeight - in px; null fits the panel to the deck
 * @property {number} globalPanelHeight - in px
 * @property {boolean} darkRoom
 * @property {number} preview2dLedIntensity
 * @property {number} preview2dTranslucency
 * @property {number} preview2dFalloff
 * @property {string | null} selectedId
 * @property {string} printFormat
 * @property {number} printOffsetY - in mm
 * @property {string[]} selectedPrintIds
 * @property {PrintPlaces} printGrid
 */

/**
 * The drawing of an icon, as Iconify describes it. See utils/iconDrawing.js.
 *
 * @typedef {object} IconDrawing
 * @property {string} body - the SVG code inside the <svg>
 * @property {number} [width] - 16 if missing, as the height
 * @property {number} [height]
 * @property {number} [left]
 * @property {number} [top]
 * @property {number} [rotate] - in quarter turns
 * @property {boolean} [hFlip]
 * @property {boolean} [vFlip]
 */

/**
 * A project that normalizeProject() has checked and repaired. A setting that is missing keeps its value in the app.
 *
 * @typedef {{ version: number, decks: Deck[], activeDeckId: string, labels: Label[], icons: Record<string, IconDrawing> } & Partial<ProjectSettings>} Project
 */

/**
 * What can be printed: a label on a key, or one that is on no key.
 *
 * @typedef {object} PrintEntry
 * @property {string} id - deck-<deck id>-slot-<position> or unused-<label id>
 * @property {string} labelId
 * @property {Label} label
 * @property {string} groupId - deck-<deck id> or library
 * @property {string} category - the name of the group
 * @property {string} hint - which key it is, empty for the library
 */

/**
 * The id of the print entry on each place of the sheet, row by row, or null for a free place.
 *
 * @typedef {(string | null)[]} PrintPlaces
 */

/**
 * A dragged label of the sheet. dc and dr are its distance in columns and rows to the label under the cursor.
 *
 * @typedef {{ id: string, sourceIdx: number, dc: number, dr: number }} MovedLabel
 */

/**
 * How the LED light is drawn: the 2D Render Settings.
 *
 * @typedef {{ intensity: number, translucency: number, falloff: number }} LightPreview
 */

/**
 * What all labels of the deck and the library are drawn with: props of LabelPreview.vue.
 *
 * @typedef {object} PreviewSettings
 * @property {number} width
 * @property {number} height
 * @property {string} material
 * @property {LabelStyle} globals
 * @property {boolean} darkRoom
 * @property {LightPreview} light
 */

/**
 * A template ref to an element, which is null while the element is not on the page.
 *
 * @typedef {Readonly<import('vue').ShallowRef<HTMLElement | null>>} ElementRef
 */

export {}
