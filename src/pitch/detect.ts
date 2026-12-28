import { PitchDetector } from 'pitchy'
import { frequencyToNote, type Note } from './notes.ts'

// A sung note detected in one frame of samples.
export interface Reading extends Note {
  frequency: number
  clarity: number
}

// Samples analysed per reading. 2048 at 44.1/48 kHz is ~45 ms: enough for low voices.
export const FRAME_SIZE = 2048

// Below this Pitchy confidence (0..1) the reading is treated as noise, not a sung note.
export const MIN_CLARITY = 0.9
// Quieter than this counts as silence: RMS of the samples, where 1 is full scale.
// 0.003 is about -50 dBFS. (Pitchy's minVolumeDecibels uses a power scale, so it's avoided.)
export const MIN_RMS = 0.003
// Range of a singing voice, with margin. Readings outside it are detector errors.
export const MIN_FREQUENCY = 60
export const MAX_FREQUENCY = 1600

export function createDetector(frameSize = FRAME_SIZE) {
  const detector = PitchDetector.forFloat32Array(frameSize)
  detector.minVolumeAbsolute = MIN_RMS
  return detector
}

// Analyse one frame of samples. Returns null when no sung note is detected.
export function analyseFrame(
  detector: PitchDetector<Float32Array>,
  samples: Float32Array,
  sampleRate: number,
): Reading | null {
  const [frequency, clarity] = detector.findPitch(samples, sampleRate)
  if (clarity < MIN_CLARITY) return null
  if (frequency < MIN_FREQUENCY || frequency > MAX_FREQUENCY) return null
  return { frequency, clarity, ...frequencyToNote(frequency) }
}
