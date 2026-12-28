// Chords: parsing a song text and transposing its chords by semitones.
//
// A song is plain text in one of two ways (both may be mixed):
//   - inline, ChordPro style:  [Am]Text of the [F]line
//   - a line of chords above a line of lyrics, lined up by column:
//         Am         F
//         Text of the line
//
// Czech/Slovak notation is supported: H means B natural, B means B flat.
// A song that uses H anywhere is written back in that notation.

interface Chord {
  root: string
  accidental?: string
  quality: string
  bass?: string
  bassAccidental?: string
}

// A piece of a line: the text sung from this chord on.
export interface Segment {
  chord: string | null
  text: string
}

export type SongLine = { type: 'line'; segments: Segment[] } | { type: 'heading'; text: string }

// Spelling used after transposing: the names most musicians expect to read.
const OUTPUT_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const BASE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

// Root, optional accidental, the rest (quality like m, 7, maj7, sus4, dim, ...), optional /bass.
const CHORD_RE = /^([A-H])(#|b|is|es)?([^/\s]*)(?:\/([A-H])(#|b|is|es)?)?$/
const QUALITY_RE = /^(m|mi|min|maj|M|dim|aug|sus|add|\+|-|°|ø|[0-9]|\(|\)|b|#)*$/

function noteIndex(letter: string, accidental: string | undefined, german: boolean) {
  let index: number
  if (letter === 'H') index = 11
  else if (letter === 'B') index = german ? 10 : 11
  else index = BASE[letter]
  if (accidental === '#' || accidental === 'is') index += 1
  if (accidental === 'b' || accidental === 'es') index -= 1
  return (index + 12) % 12
}

function noteName(index: number, german: boolean) {
  const name = OUTPUT_NAMES[index]
  if (!german) return name
  if (name === 'B') return 'H'
  if (name === 'Bb') return 'B'
  return name
}

export function parseChord(text: string): Chord | null {
  const match = CHORD_RE.exec(text)
  if (!match) return null
  const [, root, accidental, quality, bass, bassAccidental] = match
  if (!QUALITY_RE.test(quality)) return null
  return { root, accidental, quality, bass, bassAccidental }
}

export function isChord(text: string) {
  return parseChord(text) !== null
}

export function usesGermanNotation(text: string) {
  return chordTokens(text).some((chord) => /^H|\/H/.test(chord))
}

export function transposeChord(chord: string, steps: number, german = false) {
  const parsed = parseChord(chord)
  if (!parsed || steps % 12 === 0) return chord
  const shift = (index: number) => (((index + steps) % 12) + 12) % 12
  const root = noteName(shift(noteIndex(parsed.root, parsed.accidental, german)), german)
  const bass = parsed.bass
    ? '/' + noteName(shift(noteIndex(parsed.bass, parsed.bassAccidental, german)), german)
    : ''
  return root + parsed.quality + bass
}

// A line counts as a chord line when every word on it is a chord.
function isChordLine(line: string) {
  const words = line.trim().split(/\s+/)
  return words[0] !== '' && words.every(isChord)
}

function chordTokens(text: string) {
  const tokens: string[] = []
  for (const line of text.split('\n')) {
    for (const [, chord] of line.matchAll(/\[([^\]]+)\]/g)) tokens.push(chord)
    if (isChordLine(line)) tokens.push(...line.trim().split(/\s+/))
  }
  return tokens
}

// Turns a chord line placed above a lyric line into segments by column.
function mergeChordLine(chordLine: string, lyricLine: string) {
  const segments: Segment[] = []
  const chords = [...chordLine.matchAll(/\S+/g)].map((m) => ({ chord: m[0], at: m.index }))
  const leading = lyricLine.slice(0, chords[0].at)
  if (leading.trim()) segments.push({ chord: null, text: leading })
  chords.forEach(({ chord, at }, i) => {
    const end = i + 1 < chords.length ? chords[i + 1].at : Infinity
    let text = lyricLine.slice(at, end === Infinity ? undefined : end)
    // Keep chords from running into each other when the lyric is shorter than the chord line.
    if (end !== Infinity && text.length < end - at) text = text.padEnd(end - at, ' ')
    segments.push({ chord, text })
  })
  return segments
}

function parseInline(line: string) {
  const segments: Segment[] = []
  const re = /\[([^\]]+)\]/g
  let last = 0
  let chord: string | null = null
  for (const match of line.matchAll(re)) {
    const text = line.slice(last, match.index)
    if (text || chord) segments.push({ chord, text })
    chord = match[1]
    last = match.index + match[0].length
  }
  const text = line.slice(last)
  if (text || chord) segments.push({ chord, text })
  return segments
}

// Parses song text into lines; each line is a list of { chord, text } segments.
// An empty list is an empty line. A line in {curly braces} or ending with ":" alone
// (like "Refrén:") is a section heading.
export function parseSong(text: string): SongLine[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const result: SongLine[] = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isChordLine(line)) {
      const next = lines[i + 1]
      if (next !== undefined && next.trim() && !isChordLine(next) && !next.includes('[')) {
        result.push({ type: 'line', segments: mergeChordLine(line, next) })
        i += 1
      } else {
        result.push({ type: 'line', segments: mergeChordLine(line, '') })
      }
      continue
    }
    const heading = /^\s*\{(.+)\}\s*$/.exec(line) ?? /^\s*([^[\]]{1,40}:)\s*$/.exec(line)
    if (heading) {
      result.push({ type: 'heading', text: heading[1].trim() })
      continue
    }
    result.push({ type: 'line', segments: parseInline(line) })
  }
  return result
}
