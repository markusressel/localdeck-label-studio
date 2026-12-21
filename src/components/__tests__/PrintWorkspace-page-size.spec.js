import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrintWorkspace from '../PrintWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

const pageSizeRule = () => document.head.querySelector('style[data-print-page-size]')?.textContent

// The print asks the browser for the page size of Paper Format
describe('PrintWorkspace.vue page size', () => {
  let wrapper
  afterEach(() => wrapper?.unmount())

  it.each([
    ['A4', 'A4 portrait'],
    ['A4-L', 'A4 landscape'],
    ['Letter', 'Letter portrait'],
  ])('sets @page size for %s', async (format, size) => {
    const store = useStore()
    store.printFormat.value = format
    wrapper = mount(PrintWorkspace)
    await nextTick()
    expect(pageSizeRule()).toBe(`@page { size: ${size}; }`)
  })

  it('follows a change of the format and goes away with the print view', async () => {
    const store = useStore()
    store.printFormat.value = 'A4'
    wrapper = mount(PrintWorkspace)
    store.printFormat.value = 'Letter'
    await nextTick()
    expect(pageSizeRule()).toBe('@page { size: Letter portrait; }')
    wrapper.unmount()
    wrapper = null
    expect(pageSizeRule()).toBeUndefined()
  })
})
