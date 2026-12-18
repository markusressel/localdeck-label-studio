import { describe, it, expect, afterEach, vi } from 'vitest'
import { generateId } from '../utils/ids.js'
import { createStore } from '../composables/useStore.js'

describe('generateId', () => {
  afterEach(() => vi.restoreAllMocks())

  it('makes 9 characters from 0-9 and a-z, as older projects have', () => {
    for (let i = 0; i < 200; i++) expect(generateId()).toMatch(/^[0-9a-z]{9}$/)
  })

  it('never returns an id that is taken', () => {
    let call = 0
    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation((bytes) => {
      bytes.fill(call++ === 0 ? 0 : 1)
      return bytes
    })
    expect(generateId(new Set(['000000000']))).toBe('111111111')
  })

  it('gives a new label an id that no label has', () => {
    const store = createStore({ storage: null, lifecycleTarget: null, saveDelay: 60_000 })
    store.loadStateFromObject({ version: 3, labels: [{ id: '000000000' }] })
    let call = 0
    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation((bytes) => {
      bytes.fill(call++ === 0 ? 0 : 2)
      return bytes
    })
    expect(store.addLabel({ text: 'New' })).toBe('222222222')
  })
})
