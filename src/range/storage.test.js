import { describe, expect, it } from 'vitest'
import { loadRange, saveRange } from './storage.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

describe('range storage', () => {
  it('returns null when nothing is saved', () => {
    expect(loadRange(memoryStorage())).toBeNull()
  })

  it('saves and loads a range', () => {
    const storage = memoryStorage()
    saveRange({ lowest: 43, highest: 67 }, storage)
    expect(loadRange(storage)).toMatchObject({ lowest: 43, highest: 67 })
  })

  it('ignores broken data', () => {
    const storage = memoryStorage()
    storage.setItem('lip.range', '{not json')
    expect(loadRange(storage)).toBeNull()
    storage.setItem('lip.range', JSON.stringify({ lowest: 70, highest: 60 }))
    expect(loadRange(storage)).toBeNull()
  })
})
