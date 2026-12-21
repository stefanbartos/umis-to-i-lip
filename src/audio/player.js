import * as Tone from 'tone'

// Length of each reference note and the pause after it, in seconds.
export const NOTE_SECONDS = 0.9
export const GAP_SECONDS = 0.15
// Wait this long after the last note so its decay isn't picked up by the microphone.
const TAIL_SECONDS = 0.4

let synth = null

function getSynth() {
  synth ??= new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.02, decay: 0.2, sustain: 0.6, release: 0.3 },
    volume: -8,
  }).toDestination()
  return synth
}

// Call from a click before anything is played: browsers only allow audio after a user gesture.
export function unlockAudio() {
  return Tone.start()
}

// Plays MIDI notes one after another. Resolves once they have fully died away.
export async function playNotes(midiNotes) {
  await Tone.start()
  const s = getSynth()
  const start = Tone.now() + 0.05
  midiNotes.forEach((midi, i) => {
    const time = start + i * (NOTE_SECONDS + GAP_SECONDS)
    s.triggerAttackRelease(Tone.Frequency(midi, 'midi').toFrequency(), NOTE_SECONDS, time)
  })
  const total = midiNotes.length * (NOTE_SECONDS + GAP_SECONDS) + TAIL_SECONDS
  await new Promise((resolve) => setTimeout(resolve, total * 1000))
}
