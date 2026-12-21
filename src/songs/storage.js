// The singer's own songs, kept in the browser (no backend yet).
// Lyrics of well-known songs are copyrighted: only ship lyrics the author holds a license for.
import { isChord } from './chords.js'
import chlapZKriza from './lyrics/chlap-z-kriza.txt?raw'

const KEY = 'lip.songs'

// Songs the author practises. Lyrics the app doesn't ship are added by the singer.
export const STARTER_SONGS = [
  { id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: 'Szidi Tobias', body: chlapZKriza },
  { id: 'ak-nie-si-moja', title: 'Ak nie si moja', artist: 'Elán' },
  { id: 'voda-co-ma-drzi-nad-vodou', title: 'Voda, čo ma drží nad vodou', artist: 'Elán' },
  { id: 'i-only-want-to-say', title: 'I Only Want to Say (Gethsemane)', artist: 'Jesus Christ Superstar' },
].map((song) => ({ body: '', ...song, transpose: 0 }))

// A starter song the singer hasn't filled in yet gets the lyrics the app now ships.
function withStarterLyrics(song) {
  const starter = STARTER_SONGS.find((s) => s.id === song.id)
  if (!starter) return song
  // Fix the artist saved by an earlier version that misspelled it.
  const artist = song.artist === 'City Tobias' ? starter.artist : song.artist
  return { ...song, artist, body: isUnchangedStarter(song.body, starter.body) ? starter.body : song.body }
}

// True when the saved text is empty or still the shipped text of an earlier version
// (same lyrics, chords possibly missing), so a newer shipped version can replace it.
function isUnchangedStarter(body, starterBody) {
  const lyrics = (text) =>
    text
      .replace(/\[[^\]]*\]/g, '')
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter((line) => line && !/^\{.*\}$/.test(line) && !isChordOnly(line))
      .join('\n')
  return !body.trim() || lyrics(body) === lyrics(starterBody)
}

function isChordOnly(line) {
  return line.split(' ').every(isChord)
}

function isSong(value) {
  return (
    typeof value?.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    Number.isInteger(value.transpose)
  )
}

export function loadSongs(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(KEY))
    if (Array.isArray(value)) return value.filter(isSong).map((s) => withStarterLyrics({ artist: '', ...s }))
  } catch {
    // Missing or broken data: start with the starter songs.
  }
  return STARTER_SONGS
}

export function saveSongs(songs, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(songs))
  return songs
}
