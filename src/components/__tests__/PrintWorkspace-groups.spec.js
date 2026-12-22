import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrintWorkspace from '../PrintWorkspace.vue'
import CustomCheckbox from '../CustomCheckbox.vue'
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
      { id: 'd3', name: 'Library (Unused)', width: 6, height: 4, slots: { 1: one } },
    ]
    store.activeDeckId.value = 'd1'
    store.selectedPrintIds.value = []
  })

  const groupsOf = async () => {
    store.previewMode.value = true
    const wrapper = mount(PrintWorkspace)
    await nextTick()
    const groups = wrapper.findAll('.labels-checklist > div').map((group) => ({
      name: group.find('.tree-children').element.previousElementSibling.textContent.trim(),
      items: group.findAll('.checklist-item').map((item) =>
        item
          .text()
          .replace(/Slot \d+$/, '')
          .trim(),
      ),
    }))
    store.previewMode.value = false
    return groups
  }

  it('gives each deck its own group, also with the same name', async () => {
    expect(await groupsOf()).toEqual([
      { name: 'Kitchen', items: ['One'] },
      { name: 'Kitchen', items: ['Two'] },
      { name: 'Library (Unused)', items: ['One'] },
      { name: 'Library (Unused)', items: ['Spare'] },
    ])
  })

  it('shows the emoji of short codes, as on the label', async () => {
    store.labels.value = []
    store.decks.value = []
    store.addLabel({ text: 'On :fire:', icon: ':rocket:' })

    expect(await groupsOf()).toEqual([{ name: 'Library (Unused)', items: ['🚀On 🔥'] }])
  })

  it('ticks the rest of a partly ticked group with its tick box, and unticks it all', async () => {
    store.addLabel({ text: 'Extra' })
    const idOf = (text) =>
      store.printChecklistItems.value.find(
        (item) => item.label.text === text && item.groupId === 'library',
      ).id
    store.selectedPrintIds.value = ['deck-d2-slot-0', idOf('Spare')]
    store.previewMode.value = true
    const wrapper = mount(PrintWorkspace)
    await nextTick()
    const library = wrapper.findAll('.checklist-group')[3]
    const master = library.find('.checklist-group-header').findComponent(CustomCheckbox)
    expect(master.props('indeterminate')).toBe(true)
    expect(master.props('modelValue')).toBe(false)

    master.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual(['deck-d2-slot-0', idOf('Spare'), idOf('Extra')])
    expect(master.props('modelValue')).toBe(true)
    expect(master.props('indeterminate')).toBe(false)

    master.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.selectedPrintIds.value).toEqual(['deck-d2-slot-0'])
    store.previewMode.value = false
    wrapper.unmount()
  })
})
