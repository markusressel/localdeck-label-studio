import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ProjectSettings from '../ProjectSettings.vue'
import { useStore } from '../../composables/useStore.js'

describe('the look of all labels in Project Settings', () => {
  let store, wrapper

  beforeEach(() => {
    store = useStore()
    wrapper = mount(ProjectSettings)
  })
  afterEach(() => wrapper.unmount())

  const button = (text) => wrapper.findAll('.look-btn').find((b) => b.text().includes(text))
  const pressed = () =>
    wrapper.findAll('[aria-pressed="true"]').map((b) => b.text().slice(1).trim())

  it('sets the colors of the text, the icon and the background with one click', async () => {
    expect(pressed()).toEqual(['Dark on clear'])
    await button('Light on black').trigger('click')
    expect(store.globalStyle.value).toMatchObject({
      textColor: '#ffffff',
      iconColor: '#ffffff',
      backgroundColor: '#000000',
    })
    expect(pressed()).toEqual(['Light on black'])

    await button('Dark on clear').trigger('click')
    expect(store.globalStyle.value).toMatchObject({
      textColor: '#000000',
      iconColor: '#000000',
      backgroundColor: 'transparent',
    })
  })

  it('knows a look by its colors, as the color picker writes them, and marks none for others', async () => {
    store.globalTextColor.value = '#000000ff'
    await nextTick()
    expect(pressed()).toEqual(['Dark on clear'])
    store.globalTextColor.value = '#ff0000'
    await nextTick()
    expect(pressed()).toEqual([])
  })
})
