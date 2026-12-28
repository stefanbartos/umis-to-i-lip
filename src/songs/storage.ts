// The songs the app ships, and the transposition the singer picked for each,
// kept in the browser (no backend yet).
// Lyrics of well-known songs are copyrighted: only ship lyrics the author holds a license for.
import akNieSiMoja from './lyrics/ak-nie-si-moja.txt?raw'
import chlapZKriza from './lyrics/chlap-z-kriza.txt?raw'
import iOnlyWantToSay from './lyrics/i-only-want-to-say.txt?raw'
import vodaCoMaDrziNadVodou from './lyrics/voda-co-ma-drzi-nad-vodou.txt?raw'

const KEY = 'lip.songs.transpose'

export interface Song {
  id: string
  title: string
  artist: string
  /** Lyrics with chords; empty on the public site. */
  body: string
}

export const SONGS: Song[] = [
  { id: 'chlap-z-kriza', title: 'Chlap z kríža', artist: 'Szidi Tobias', body: chlapZKriza },
  { id: 'ak-nie-si-moja', title: 'Ak nie si moja', artist: 'Elán', body: akNieSiMoja },
  {
    id: 'voda-co-ma-drzi-nad-vodou',
    title: 'Voda, čo ma drží nad vodou',
    artist: 'Elán',
    body: vodaCoMaDrziNadVodou,
  },
  {
    id: 'i-only-want-to-say',
    title: 'I Only Want to Say (Gethsemane)',
    artist: 'Jesus Christ Superstar',
    body: iOnlyWantToSay,
  },
]

// Semitones by song id.
export type Transpositions = Record<string, number>

export function loadTranspositions(
  storage: Pick<Storage, 'getItem'> = globalThis.localStorage,
): Transpositions {
  try {
    const value: unknown = JSON.parse(storage.getItem(KEY) ?? 'null')
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, number] =>
          Number.isInteger(entry[1]),
        ),
      )
    }
  } catch {
    // Missing or broken data: every song in its original key.
  }
  return {}
}

export function saveTranspositions(
  transpositions: Transpositions,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): Transpositions {
  storage.setItem(KEY, JSON.stringify(transpositions))
  return transpositions
}
