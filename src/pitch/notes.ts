// Note math: frequency <-> MIDI note number <-> note name + cents.
// midiToName gives the internal English name (C#, B) and scientific octave (C4 = middle C).
// What the singer sees is formatted by noteParts / midiToLabel in the chosen notation.

export interface Note {
  midi: number
  /** How far off the note, -50..+50. */
  cents: number
  name: string
  octave: number
}

export interface NoteParts {
  name: string
  mark: string
  below: boolean
}

export const A4_FREQUENCY = 440
const A4_MIDI = 69
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function frequencyToMidi(frequency: number, a4 = A4_FREQUENCY) {
  return A4_MIDI + 12 * Math.log2(frequency / a4)
}

export function midiToFrequency(midi: number, a4 = A4_FREQUENCY) {
  return a4 * 2 ** ((midi - A4_MIDI) / 12)
}

export function midiToName(midi: number) {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  return { name, octave }
}

// The nearest note to a frequency and how far off it is, in cents (-50..+50).
export function frequencyToNote(frequency: number, a4 = A4_FREQUENCY): Note {
  const exact = frequencyToMidi(frequency, a4)
  const midi = Math.round(exact)
  const cents = Math.round((exact - midi) * 100)
  return { midi, cents, ...midiToName(midi) }
}

export const NOTATIONS = {
  // Scientific pitch notation: middle C = C4, A 440 Hz = A4.
  scientific: { example: 'C4, F#3, B4' },
  // Helmholtz, as taught in Slovakia and Czechia: middle C = c1, B natural = h, sharps as -is.
  helmholtz: { example: 'c1, fis, h1' },
}
export type Notation = keyof typeof NOTATIONS
export const NOTATION_IDS = Object.keys(NOTATIONS) as Notation[]
export const DEFAULT_NOTATION: Notation = 'helmholtz'

const HELMHOLTZ_NAMES = ['c', 'cis', 'd', 'dis', 'e', 'f', 'fis', 'g', 'gis', 'a', 'ais', 'h']
const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

// The pieces of a note name in a notation: { name, mark, below }.
// `mark` is the octave digit(s); `below` means it belongs under the letter (Helmholtz C₁, the contra octave).
export function noteParts(midi: number, notation: Notation = DEFAULT_NOTATION): NoteParts {
  const { name, octave } = midiToName(midi)
  if (notation !== 'helmholtz') return { name, mark: String(octave), below: false }

  const helmholtz = HELMHOLTZ_NAMES[((midi % 12) + 12) % 12]
  // Scientific octave 3 = small octave (c), 4 = one-line (c1), 5 = two-line (c2) …
  if (octave >= 3)
    return { name: helmholtz, mark: octave === 3 ? '' : String(octave - 3), below: false }
  const upper = helmholtz[0].toUpperCase() + helmholtz.slice(1)
  // 2 = great octave (C), 1 = contra (C₁), 0 = subcontra (C₂).
  return { name: upper, mark: octave === 2 ? '' : String(2 - octave), below: true }
}

// "C4", "F#2" … or "c1", "Fis", "C₁" …
export function midiToLabel(midi: number, notation: Notation = DEFAULT_NOTATION) {
  const { name, mark, below } = noteParts(midi, notation)
  return name + (below ? [...mark].map((d) => SUBSCRIPT_DIGITS[Number(d)]).join('') : mark)
}
