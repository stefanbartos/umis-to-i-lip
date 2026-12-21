// Finds the lowest and highest note a singer can hold.
// A note only counts once it has been held steadily, so a single glitch
// or an octave jump of the detector can't spoil the range.

// How long a note must be held to count.
export const HOLD_MS = 300
// How far (in semitones) the voice may drift from the note while holding it.
// 0.75 lets vibrato through without merging neighbouring notes.
export const DRIFT_SEMITONES = 0.75
// A gap without a reading longer than this ends the held note.
export const MAX_GAP_MS = 300

export function createRangeTracker() {
  let lowest = null
  let highest = null
  let candidate = null // { midi, since, lastSeen }

  return {
    // Feed one reading (from analyseFrame, or null for silence) and its time in ms.
    // Returns the note being held right now, or null.
    update(reading, now) {
      if (!reading) {
        if (candidate && now - candidate.lastSeen > MAX_GAP_MS) candidate = null
        return null
      }

      const exact = reading.midi + reading.cents / 100
      const continues =
        candidate &&
        now - candidate.lastSeen <= MAX_GAP_MS &&
        Math.abs(exact - candidate.midi) <= DRIFT_SEMITONES

      if (!continues) {
        candidate = { midi: reading.midi, since: now, lastSeen: now }
        return null
      }

      candidate.lastSeen = now
      if (now - candidate.since < HOLD_MS) return null

      if (lowest === null || candidate.midi < lowest) lowest = candidate.midi
      if (highest === null || candidate.midi > highest) highest = candidate.midi
      return candidate.midi
    },

    get range() {
      return lowest === null ? null : { lowest, highest }
    },

    reset() {
      lowest = null
      highest = null
      candidate = null
    },
  }
}
