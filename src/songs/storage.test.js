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

describe('starter lyrics', () => {
  it('fills in lyrics for a saved starter song that has none', () => {
    const storage = memoryStorage()
    saveSongs([{ id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: '', body: '', transpose: 1 }], storage)
    const [song] = loadSongs(storage)
    expect(song.body).toContain('Kríž a na kríži')
    expect(song.transpose).toBe(1)
  })

  it('keeps lyrics the singer wrote', () => {
    const storage = memoryStorage()
    saveSongs([{ id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: '', body: '[C]mine', transpose: 0 }], storage)
    expect(loadSongs(storage)[0].body).toBe('[C]mine')
  })
})

describe('starter lyrics updates', () => {
  it('replaces lyrics saved by an earlier version without chords', () => {
    const storage = memoryStorage()
    const shipped = loadSongs(storage)[0].body
    const withoutChords = shipped.replace(/\[[^\]]*\]/g, '')
    saveSongs([{ id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: 'City Tobias', body: withoutChords, transpose: 2 }], storage)
    const [song] = loadSongs(storage)
    expect(song.body).toBe(shipped)
    expect(song.body).toContain('[Cm]')
    expect(song.artist).toBe('Szidi Tobias')
    expect(song.transpose).toBe(2)
  })
})
