import { describe, expect, it } from 'vitest'
import { memoryStorage } from '../testing/memoryStorage'
import { DEFAULT_NOTATION } from '../pitch/notes'
import { loadNotation, saveNotation } from './notation'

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
    // @ts-expect-error: not a notation
    expect(() => saveNotation('solfege', storage)).toThrow('Unknown notation: solfege')
  })
})
