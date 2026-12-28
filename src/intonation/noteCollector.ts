// Splits what the singer sings into separate notes.
// A note ends when the singer stops (a null reading) or moves to another pitch.
// It counts if it lasted at least MIN_NOTE_MS. Its pitch is the average over the
// whole note except the first SETTLE_MS, so the slide onto the note doesn't count.
// The singer can hold a note as long as they like.

import type { Reading } from '../pitch/detect.ts'

export const MIN_NOTE_MS = 600
export const SETTLE_MS = 150
// How far (in semitones) the voice may drift while still singing the same note.
export const DRIFT_SEMITONES = 0.75

interface CurrentNote {
  start: number
  lastSeen: number
  anchor: number
  samples: { t: number; pitch: number }[]
}

export interface SungNote {
  /** Exact MIDI pitch, e.g. 60.12. */
  pitch: number
  durationMs: number
}

export function createNoteCollector() {
  let current: CurrentNote | null = null

  // Ends the current note. Returns it if it was long enough, else null.
  function end(): SungNote | null {
    const note = current
    current = null
    if (!note || note.lastSeen - note.start < MIN_NOTE_MS) return null
    const settled = note.samples.filter((s) => s.t - note.start >= SETTLE_MS)
    return {
      pitch: settled.reduce((sum, s) => sum + s.pitch, 0) / settled.length,
      durationMs: note.lastSeen - note.start,
    }
  }

  return {
    // Feed one reading (from analyseFrame) and its time in ms; null means the singer stopped.
    // Returns a finished note or null.
    update(reading: Pick<Reading, 'midi' | 'cents'> | null, now: number): SungNote | null {
      if (!reading) return end()

      const pitch = reading.midi + reading.cents / 100
      let finished: SungNote | null = null
      if (current && Math.abs(pitch - current.anchor) > DRIFT_SEMITONES) finished = end()

      current ??= { start: now, lastSeen: now, anchor: pitch, samples: [] }
      current.lastSeen = now
      current.samples.push({ t: now, pitch })
      return finished
    },

    // Is a note being held long enough to count right now?
    get holding() {
      return current !== null && current.lastSeen - current.start >= MIN_NOTE_MS
    },

    // Ends whatever is being sung (e.g. when time runs out).
    flush: end,
  }
}

// How far a sung pitch is from the target, in cents, and whether that's in tune.
export function scoreNote(target: number, pitch: number, toleranceCents: number) {
  const cents = Math.round((pitch - target) * 100)
  return { cents, inTune: Math.abs(cents) <= toleranceCents }
}
