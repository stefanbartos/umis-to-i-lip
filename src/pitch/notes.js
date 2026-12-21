// Note math: frequency <-> MIDI note number <-> note name + cents.
// Note names use the English convention (B, not the Czech/Slovak H).

export const A4_FREQUENCY = 440
const A4_MIDI = 69
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function frequencyToMidi(frequency, a4 = A4_FREQUENCY) {
  return A4_MIDI + 12 * Math.log2(frequency / a4)
}

export function midiToFrequency(midi, a4 = A4_FREQUENCY) {
  return a4 * 2 ** ((midi - A4_MIDI) / 12)
}

export function midiToName(midi) {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  return { name, octave }
}

// The nearest note to a frequency and how far off it is, in cents (-50..+50).
export function frequencyToNote(frequency, a4 = A4_FREQUENCY) {
  const exact = frequencyToMidi(frequency, a4)
  const midi = Math.round(exact)
  const cents = Math.round((exact - midi) * 100)
  return { midi, cents, ...midiToName(midi) }
}

// "C4", "F#2" …
export function midiToLabel(midi) {
  const { name, octave } = midiToName(midi)
  return `${name}${octave}`
}
