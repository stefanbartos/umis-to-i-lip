import * as Tone from 'tone'
import type { Exercise } from '../warmup/exercises'

// Length of each reference note and the pause after it, in seconds.
export const NOTE_SECONDS = 0.9
export const GAP_SECONDS = 0.15
// Wait this long after the last note so its decay isn't picked up by the microphone.
const TAIL_SECONDS = 0.4

let synth: Tone.PolySynth<Tone.Synth> | null = null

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
export async function playNotes(midiNotes: number[]) {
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

let drone: Tone.Synth | null = null
// Bumped by stopDrone(), so a startDrone() still waiting for Tone.start() doesn't sound after a stop.
let droneToken = 0

// Starts a note that keeps sounding until stopDrone() (or another startDrone()).
export async function startDrone(midi: number) {
  stopDrone()
  const token = droneToken
  await Tone.start()
  if (token !== droneToken) return
  drone = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.7, release: 0.3 },
    volume: -10,
  }).toDestination()
  drone.triggerAttack(Tone.Frequency(midi, 'midi').toFrequency())
}

export function stopDrone() {
  droneToken += 1
  if (!drone) return
  const d = drone
  drone = null
  d.triggerRelease()
  setTimeout(() => d.dispose(), 1000)
}

// Warm-up accompaniment: the root chord sounds alone for CHORD_LEAD_IN as a cue, then stays
// under the melody (the exercise's pattern), then REST_SECONDS of silence to breathe.
const CHORD_LEAD_IN = 0.8
const REST_SECONDS = 1.2
const toFrequency = (midi: number) => Tone.Frequency(midi, 'midi').toFrequency()

// Plays one step of a warm-up exercise. Resolves when the step (including the rest) is over,
// or straight away when `signal` aborts, which also silences it.
export async function playPattern(
  { pattern, noteSeconds }: Pick<Exercise, 'pattern' | 'noteSeconds'>,
  root: number,
  chord: number[],
  signal?: AbortSignal,
) {
  await Tone.start()
  if (signal?.aborted) return

  // Fresh synths per step: disposing them is the reliable way to cancel notes already scheduled.
  const melody = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.02, decay: 0.15, sustain: 0.6, release: 0.15 },
    volume: -8,
  }).toDestination()
  const harmony = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sine' },
    envelope: { attack: 0.05, decay: 0.3, sustain: 0.5, release: 0.6 },
    volume: -18,
  }).toDestination()

  const start = Tone.now() + 0.05
  const melodyStart = start + CHORD_LEAD_IN
  const melodyEnd = melodyStart + pattern.length * noteSeconds
  harmony.triggerAttackRelease(chord.map(toFrequency), melodyEnd - start, start)
  pattern.forEach((semitones, i) => {
    melody.triggerAttackRelease(
      toFrequency(root + semitones),
      noteSeconds * 0.9,
      melodyStart + i * noteSeconds,
    )
  })

  await new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(finish, (melodyEnd - start + REST_SECONDS) * 1000)
    signal?.addEventListener('abort', finish)
  })
  melody.dispose()
  harmony.dispose()
}
