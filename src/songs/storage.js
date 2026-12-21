// The singer's own songs, kept in the browser (no backend yet).
// Lyrics of well-known songs are copyrighted, so the app ships no lyrics: the singer
// pastes in the text they practise from, for themselves only.

const KEY = 'lip.songs'

// Songs the author practises. Only titles: the singer adds lyrics and chords.
export const STARTER_SONGS = [
  { id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: 'City Tobias' },
  { id: 'ak-nie-si-moja', title: 'Ak nie si moja', artist: 'Elán' },
  { id: 'voda-co-ma-drzi-nad-vodou', title: 'Voda, čo ma drží nad vodou', artist: 'Elán' },
  { id: 'i-only-want-to-say', title: 'I Only Want to Say (Gethsemane)', artist: 'Jesus Christ Superstar' },
].map((song) => ({ ...song, body: '', transpose: 0 }))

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
    if (Array.isArray(value)) return value.filter(isSong).map((s) => ({ artist: '', ...s }))
  } catch {
    // Missing or broken data: start with the starter songs.
  }
  return STARTER_SONGS
}

export function saveSongs(songs, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(songs))
  return songs
}
