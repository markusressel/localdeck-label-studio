import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrintWorkspace from '../PrintWorkspace.vue'
import { useStore } from '../../composables/useStore.js'

describe('PrintWorkspace.vue checklist groups', () => {
  let store

  beforeEach(() => {
    store = useStore()
    store.labels.value = []
    const one = store.addLabel({ text: 'One' })
    const two = store.addLabel({ text: 'Two' })
    store.addLabel({ text: 'Spare' })
    store.decks.value = [
      { id: 'd1', name: 'Kitchen', width: 6, height: 4, slots: { 0: one } },
      { id: 'd2', name: 'Kitchen', width: 6, height: 4, slots: { 0: two } },
      { id: 'd3', name: 'Library (Unused)', width: 6, height: 4, slots: { 1: one } }
    ]
    store.activeDeckId.value = 'd1'
    store.selectedPrintIds.value = []
  })

  const groupsOf = async () => {
    store.previewMode.value = true
    const wrapper = mount(PrintWorkspace)
    await nextTick()
    const groups = wrapper.findAll('.labels-checklist > div').map(group => ({
      name: group.find('.tree-children').element.previousElementSibling.textContent.trim(),
      items: group.findAll('.checklist-item').map(item => item.text().replace(/Slot \d+$/, '').trim())
    }))
    store.previewMode.value = false
    return groups
  }

  it('gives each deck its own group, also with the same name', async () => {
    expect(await groupsOf()).toEqual([
      { name: 'Kitchen', items: ['One'] },
      { name: 'Kitchen', items: ['Two'] },
      { name: 'Library (Unused)', items: ['One'] },
      { name: 'Library (Unused)', items: ['Spare'] }
    ])
  })
})
