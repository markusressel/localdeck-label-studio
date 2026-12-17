import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PrintWorkspace from '../PrintWorkspace.vue'
import AlertBox from '../AlertBox.vue'
import { useStore } from '../../composables/useStore.js'

describe('PrintWorkspace.vue print reminder', () => {
  it.each([
    ['A4', 'A4 (Portrait)'],
    ['A4-L', 'A4 (Landscape)'],
    ['Letter', 'US Letter']
  ])('names the paper format %s as the format list does', (format, name) => {
    const store = useStore()
    store.printFormat.value = format
    store.previewMode.value = true
    const wrapper = mount(PrintWorkspace)
    expect(wrapper.findComponent(AlertBox).find('strong').text()).toBe(name)
    store.previewMode.value = false
  })
})
