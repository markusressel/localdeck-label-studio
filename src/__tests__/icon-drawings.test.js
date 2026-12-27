import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { _api, addIcon, getIcon } from '@iconify/vue'
import { createStore } from '../composables/useStore.js'
import { cleanDrawing } from '../utils/iconDrawing.js'

const memoryStorage = () => {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}
const LAMP = { body: '<path fill="currentColor" d="M4 4h16v16H4z"/>', width: 24, height: 24 }
const project = (icon, icons) =>
  JSON.stringify({ version: 4, labels: [{ id: 'a', text: 'A', icon }], ...(icons && { icons }) })

describe('a drawing of an icon in a project file', () => {
  it.each([
    ['shapes', '<g fill="none"><path d="M0 0"/><circle cx="1" cy="1" r="1"/></g>'],
    ['a gradient', '<defs><linearGradient id="a"/></defs><path fill="url(#a)" d="M0 0"/>'],
    ['a part used again', '<use href="#a"/><use xlink:href="#a"/>'],
  ])('may hold %s', (_, body) => {
    expect(cleanDrawing({ body, width: 24 })).toEqual({ body, width: 24 })
  })

  it.each([
    ['a script', '<script>alert(1)</script>'],
    ['a handler', '<path onload="alert(1)" d="M0 0"/>'],
    ['HTML', '<foreignObject><img src="x" onerror="alert(1)"/></foreignObject>'],
    ['an element of another namespace', '<path xmlns="http://www.w3.org/1999/xhtml"/>'],
    ['a link', '<use href="https://example.com/a.svg#a"/>'],
    ['a link to a script', '<a href="javascript:alert(1)"><path d="M0 0"/></a>'],
    ['a value from the network', '<path fill="url(https://example.com/a)" d="M0 0"/>'],
    ['a style', '<path style="fill:red" d="M0 0"/>'],
    ['an animation', '<path d="M0 0"><animate attributeName="d"/></path>'],
    ['hidden code', '<!-- --><path d="M0 0"/>'],
    ['code as text', '<![CDATA[<img src=x onerror=alert(1)>]]>'],
    ['the end of the drawing', '</svg><img src="x" onerror="alert(1)"/><svg>'],
    ['HTML that is no XML', '<img src=x onerror=alert(1)>'],
  ])('is dropped with %s', (_, body) => {
    expect(cleanDrawing({ body })).toBeNull()
  })

  it.each([null, 'text', 3, {}, { body: 3 }])('is dropped when it is %j', (value) => {
    expect(cleanDrawing(value)).toBeNull()
  })
})

describe('the icons of a project', () => {
  let store

  beforeEach(() => {
    _api.setFetch(() => Promise.reject(new Error('offline')))
    store = createStore({ storage: memoryStorage() })
  })
  afterEach(() => vi.restoreAllMocks())

  it('are saved with it, but only those on a label', async () => {
    addIcon('test:used', LAMP)
    addIcon('test:unused', LAMP)
    store.addLabel({ icon: 'test:used' })
    store.addLabel({ icon: '🔥' })
    const id = store.addLabel({ icon: 'test:unused' })
    await nextTick()
    store.updateLabel(id, { icon: '' })
    await nextTick()
    expect(JSON.parse(store.exportProject()).icons).toEqual({ 'test:used': LAMP })
  })

  it('come from the project when there is no network', async () => {
    expect(getIcon('test:from-file')).toBeFalsy()
    store.importProject(project('test:from-file', { 'test:from-file': LAMP }))
    await nextTick()
    expect(getIcon('test:from-file').body).toBe(LAMP.body)
    expect(store.iconsNotLoaded(store.labels.value)).toEqual([])
  })

  it('do not replace the icons of the app', () => {
    const { body } = getIcon('mdi:undo')
    store.importProject(project('mdi:undo', { 'mdi:undo': LAMP }))
    expect(getIcon('mdi:undo').body).toBe(body)
  })

  it('are named when they could not be loaded, unless a picture covers them', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    store.importProject(project('test:gone'))
    await nextTick()
    expect(store.iconsNotLoaded(store.labels.value)).toEqual(['test:gone'])
    store.updateLabel('a', { image: 'data:image/png;base64,AA==' })
    expect(store.iconsNotLoaded(store.labels.value)).toEqual([])
  })

  it('of a project of version 3 are loaded again', () => {
    store.importProject(JSON.stringify({ version: 3, labels: [{ id: 'a', icon: 'mdi:home' }] }))
    expect(store.getStateObject()).toMatchObject({ version: 4, icons: {} })
  })
})
