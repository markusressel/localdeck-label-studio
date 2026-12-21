import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import LabelEditor from '../LabelEditor.vue'
import { useStore } from '../../composables/useStore.js'

// jsdom keeps no real file selection, so mimic the browser: the input remembers the chosen
// file in its value, and choosing the same file again fires no change event.
const makeFileInput = (input) => {
  let value = ''
  let files = []
  Object.defineProperty(input, 'value', {
    get: () => value,
    set: (v) => {
      value = v
      if (v === '') files = []
    },
    configurable: true,
  })
  Object.defineProperty(input, 'files', { get: () => files, configurable: true })
  return (file) => {
    const path = `C:\\fakepath\\${file.name}`
    if (value === path) return
    value = path
    files = [file]
    input.dispatchEvent(new Event('change'))
  }
}

const waitForReader = async () => {
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5))
    await flushPromises()
  }
}

describe('LabelEditor.vue uploading the same picture again', () => {
  let store
  let label

  beforeEach(() => {
    // jsdom loads no images: a small picture, which is kept as it is
    vi.stubGlobal(
      'Image',
      class {
        set src(value) {
          this.width = 100
          this.height = 80
          setTimeout(() => this.onload())
        }
      },
    )
    store = useStore()
    store.labels.value = []
    const id = store.addLabel({ text: 'Photo', icon: 'mdi:home' })
    label = store.labels.value.find((l) => l.id === id)
  })

  afterEach(() => vi.unstubAllGlobals())

  it('takes the same file again after Remove', async () => {
    const wrapper = mount(LabelEditor, { props: { label } })
    const chooseFile = makeFileInput(wrapper.find('input[type="file"]').element)
    const file = new File(['picture'], 'photo.png', { type: 'image/png' })

    chooseFile(file)
    await waitForReader()
    expect(label.image).toMatch(/^data:image\/png/)

    await wrapper
      .findAll('a')
      .find((a) => a.text() === 'Remove')
      .trigger('click')
    expect(label.image).toBeNull()

    chooseFile(file)
    await waitForReader()
    expect(label.image).toMatch(/^data:image\/png/)
  })
})
