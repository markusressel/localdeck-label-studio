import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import IconPicker from '../IconPicker.vue'

const emittedValues = (wrapper) => (wrapper.emitted('update:modelValue') || []).map((e) => e[0])
const dropdown = () => document.body.querySelector('.picker-dropdown')
const iconTitles = () =>
  [...document.body.querySelectorAll('.icon-cell[title]')].map((c) => c.getAttribute('title'))

// A fetch whose answers the test hands out in any order
const deferredFetch = () => {
  const pending = []
  const fetchMock = vi.fn(
    (url, { signal } = {}) =>
      new Promise((resolve, reject) => {
        const entry = {
          url,
          resolve: (icons) => resolve({ ok: true, json: async () => ({ icons }) }),
        }
        signal?.addEventListener('abort', () =>
          reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
        )
        pending.push(entry)
      }),
  )
  return { fetchMock, pending }
}

describe('IconPicker.vue list and search', () => {
  let wrapper

  beforeEach(() => {
    vi.useFakeTimers()
    wrapper = mount(IconPicker, { props: { modelValue: 'mdi:home' }, attachTo: document.body })
  })

  afterEach(() => {
    wrapper.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('does not open or emit when the icon changes from outside', async () => {
    await wrapper.setProps({ modelValue: 'mdi:lock' })
    await nextTick()
    expect(wrapper.find('input').element.value).toBe('mdi:lock')
    expect(dropdown()).toBeNull()
    expect(emittedValues(wrapper)).toEqual([])
  })

  it('shows only the answer of the latest search when an older one arrives later', async () => {
    const { fetchMock, pending } = deferredFetch()
    vi.stubGlobal('fetch', fetchMock)
    const input = wrapper.find('input')

    await input.setValue('lamp')
    vi.advanceTimersByTime(500)
    await input.setValue('arrow')
    vi.advanceTimersByTime(500)
    expect(fetchMock).toHaveBeenCalledTimes(2)

    pending[1].resolve(['mdi:arrow-up'])
    await flushPromises()
    pending[0].resolve(['mdi:lamp'])
    await flushPromises()

    expect(iconTitles()).toEqual(['mdi:arrow-up'])
  })

  it('does not search after it was removed', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await wrapper.find('input').setValue('lamp')
    wrapper.unmount()
    vi.advanceTimersByTime(1000)
    expect(fetchMock).not.toHaveBeenCalled()
    wrapper = mount(IconPicker, { props: { modelValue: '' } })
  })

  it('closes on Escape and shows the current icon again', async () => {
    const input = wrapper.find('input')
    input.element.focus()
    await input.setValue('lam')
    expect(dropdown()).not.toBeNull()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(dropdown()).toBeNull()
    expect(input.element.value).toBe('mdi:home')
    expect(emittedValues(wrapper)).toEqual([])
  })

  it('emits a typed emoji short code once', async () => {
    await wrapper.find('input').setValue(':fire:')
    await nextTick()
    expect(emittedValues(wrapper)).toEqual(['🔥'])
  })

  it('goes from the field into the list with Arrow Down', async () => {
    const input = wrapper.find('input')
    await input.trigger('click')
    await nextTick()
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement.classList.contains('icon-cell')).toBe(true)
  })

  it('asks the icon search only for three characters or more', async () => {
    const { fetchMock } = deferredFetch()
    vi.stubGlobal('fetch', fetchMock)
    const input = wrapper.find('input')

    await input.setValue('la')
    vi.advanceTimersByTime(500)
    expect(fetchMock).not.toHaveBeenCalled()

    await input.setValue('lam')
    vi.advanceTimersByTime(499)
    expect(fetchMock).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows the popular icons again after a search that found nothing was closed', async () => {
    const { fetchMock, pending } = deferredFetch()
    vi.stubGlobal('fetch', fetchMock)
    const input = wrapper.find('input')
    await input.setValue('zzzz')
    vi.advanceTimersByTime(500)
    pending[0].resolve([])
    await flushPromises()
    expect(iconTitles()).toEqual([])

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await input.trigger('click')
    expect(iconTitles()).toContain('mdi:lightbulb')
  })

  it('logs a failed search and stops the loading sign', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 })),
    )
    await wrapper.find('input').setValue('lamp')
    vi.advanceTimersByTime(500)
    await nextTick()
    await flushPromises()

    expect(logged).toHaveBeenCalledWith('Failed to search icons', expect.any(Error))
    expect(document.body.querySelector('.searching-icon')).toBeNull()
    logged.mockRestore()
  })
})
