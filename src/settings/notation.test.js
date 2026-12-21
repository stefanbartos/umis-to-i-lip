import { describe, expect, it } from 'vitest'
import { DEFAULT_NOTATION } from '../pitch/notes.js'
import { loadNotation, saveNotation } from './notation.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

describe('notation storage', () => {
  it('uses the default when nothing is saved', () => {
    expect(loadNotation(memoryStorage())).toBe(DEFAULT_NOTATION)
  })

  it('saves and loads the notation', () => {
    const storage = memoryStorage()
    saveNotation('scientific', storage)
    expect(loadNotation(storage)).toBe('scientific')
    saveNotation('helmholtz', storage)
    expect(loadNotation(storage)).toBe('helmholtz')
  })

  it('ignores unknown values', () => {
    const storage = memoryStorage()
    storage.setItem('lip.notation', 'solfege')
    expect(loadNotation(storage)).toBe(DEFAULT_NOTATION)
    expect(() => saveNotation('solfege', storage)).toThrow('Unknown notation: solfege')
  })
})
