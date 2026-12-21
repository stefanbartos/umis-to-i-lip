import { describe, expect, it } from 'vitest'
import { loadSongs, saveSongs, STARTER_SONGS } from './storage.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

describe('song storage', () => {
  it('starts with the starter songs', () => {
    expect(loadSongs(memoryStorage())).toEqual(STARTER_SONGS)
  })

  it('saves and loads songs', () => {
    const storage = memoryStorage()
    const songs = [{ id: 'a', title: 'A', artist: 'B', body: '[C]la', transpose: -2 }]
    saveSongs(songs, storage)
    expect(loadSongs(storage)).toEqual(songs)
  })

  it('keeps an empty list once the singer deletes everything', () => {
    const storage = memoryStorage()
    saveSongs([], storage)
    expect(loadSongs(storage)).toEqual([])
  })

  it('ignores broken data', () => {
    const storage = memoryStorage()
    storage.setItem('lip.songs', '{not json')
    expect(loadSongs(storage)).toEqual(STARTER_SONGS)
  })
})
