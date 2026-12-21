import { describe, expect, it } from 'vitest'
import { loadTranspositions, saveTranspositions, SONGS } from './storage.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

describe('songs', () => {
  it('ships Chlap z kríža with chords', () => {
    expect(SONGS[0].body).toContain('[Cm]Kríž a na kríži')
  })
})

describe('transposition storage', () => {
  it('starts with every song in its original key', () => {
    expect(loadTranspositions(memoryStorage())).toEqual({})
  })

  it('saves and loads transpositions', () => {
    const storage = memoryStorage()
    saveTranspositions({ 'chlap-z-kriza': -2 }, storage)
    expect(loadTranspositions(storage)).toEqual({ 'chlap-z-kriza': -2 })
  })

  it('ignores broken data', () => {
    const storage = memoryStorage()
    storage.setItem('lip.songs.transpose', '{not json')
    expect(loadTranspositions(storage)).toEqual({})
    storage.setItem('lip.songs.transpose', JSON.stringify({ a: 'x', b: 1 }))
    expect(loadTranspositions(storage)).toEqual({ b: 1 })
  })
})
