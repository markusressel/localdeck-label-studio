import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import LabelEditor from '../LabelEditor.vue'
import { useStore } from '../../composables/useStore.js'

describe('LabelEditor.vue sections', () => {
  let store
  let label
  let wrapper

  beforeEach(() => {
    store = useStore()
    store.labels.value = []
    const id = store.addLabel({ text: 'Lamp', icon: 'mdi:lightbulb' })
    label = store.labels.value.find((l) => l.id === id)
    wrapper = mount(LabelEditor, { props: { label } })
  })

  afterEach(() => {
    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  const checkbox = (text) =>
    wrapper.findAll('[role="checkbox"]').find((box) => box.text().includes(text))
  const light = () => [label.lightColor, label.lightBrightness, label.lightEffect]

  it('starts the text override with the default style and discards it when switched off', async () => {
    await checkbox('Global Text').trigger('click')
    expect([label.textSize, label.textColor]).toEqual([
      store.globalTextSize.value,
      store.globalTextColor.value,
    ])

    store.updateLabel(label.id, { textSize: 20 })
    await flushPromises()
    await checkbox('Global Text').trigger('click')
    expect([label.textSize, label.textColor]).toEqual([null, null])

    await checkbox('Global Text').trigger('click')
    expect(label.textSize).toBe(store.globalTextSize.value)
  })

  it('remembers the light override until the editor is closed', async () => {
    store.updateLabel(label.id, { lightColor: '#ff0000', lightBrightness: 30, lightEffect: null })
    await flushPromises()

    await checkbox('Override LED').trigger('click')
    expect(light()).toEqual([null, null, null])
    await checkbox('Override LED').trigger('click')
    expect(light()).toEqual(['#ff0000', 30, null])

    await checkbox('Override LED').trigger('click')
    wrapper.unmount()
    wrapper = mount(LabelEditor, { props: { label } })
    await checkbox('Override LED').trigger('click')
    expect(light()).toEqual(['#10b981', 80, 'static'])
  })

  it('sets the light override back to its defaults', async () => {
    store.updateLabel(label.id, { lightColor: '#ff0000', lightBrightness: 30, lightEffect: null })
    await flushPromises()
    await wrapper.find('button[title="Reset to default LED"]').trigger('click')
    expect(light()).toEqual(['#10b981', 80, 'static'])
  })

  it('keeps a picture that is ready only after another label was selected', async () => {
    let finishLoading
    vi.stubGlobal(
      'Image',
      class {
        set src(_value) {
          this.width = 100
          this.height = 80
          finishLoading = () => this.onload()
        }
      },
    )
    const input = wrapper.find('input[type="file"]')
    const file = new File(['picture'], 'photo.png', { type: 'image/png' })
    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')
    await vi.waitFor(() => expect(finishLoading).toBeDefined())

    wrapper.unmount()
    finishLoading()
    await flushPromises()

    expect(label.image).toMatch(/^data:image\/png/)
  })
})
