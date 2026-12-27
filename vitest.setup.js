// As main.js does: the icons of the app itself need no network
import './src/bundledIcons.js'

// What Reka UI needs of a browser and jsdom doesn't have. jsdom has no layout, so nothing ever resizes
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const captures = new WeakMap()
Object.assign(Element.prototype, {
  setPointerCapture(id) {
    captures.set(this, id)
  },
  hasPointerCapture(id) {
    return captures.get(this) === id
  },
  releasePointerCapture() {
    captures.delete(this)
  },
})
