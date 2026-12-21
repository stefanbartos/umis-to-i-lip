// Splits what the singer sings into separate notes.
// A note is collected once it has been held for HOLD_MS. Its pitch is the average
// after the first SETTLE_MS, so the slide onto the note (the attack) doesn't count.
// After a note is collected, the next one starts only when the pitch moves away
// or the singer pauses, so one long note isn't counted twice.

export const HOLD_MS = 600
export const SETTLE_MS = 150
// How far (in semitones) the voice may drift while still singing the same note.
export const DRIFT_SEMITONES = 0.75
export const MAX_GAP_MS = 300

export function createNoteCollector() {
  let current = null // { start, lastSeen, anchor, samples: [{ t, pitch }], collected }

  return {
    // Feed one reading (from analyseFrame, or null) and its time in ms.
    // Returns { pitch } (exact MIDI pitch, e.g. 60.12) when a note is complete, else null.
    update(reading, now) {
      if (!reading) {
        if (current && now - current.lastSeen > MAX_GAP_MS) current = null
        return null
      }

      const pitch = reading.midi + reading.cents / 100
      const continues =
        current && now - current.lastSeen <= MAX_GAP_MS && Math.abs(pitch - current.anchor) <= DRIFT_SEMITONES

      if (!continues) {
        current = { start: now, lastSeen: now, anchor: pitch, samples: [], collected: false }
      }
      current.lastSeen = now
      current.samples.push({ t: now, pitch })

      if (current.collected || now - current.start < HOLD_MS) return null

      const settled = current.samples.filter((s) => s.t - current.start >= SETTLE_MS)
      current.collected = true
      return { pitch: settled.reduce((sum, s) => sum + s.pitch, 0) / settled.length }
    },

    reset() {
      current = null
    },
  }
}

// How far a sung pitch is from the target, in cents, and whether that's in tune.
export function scoreNote(target, pitch, toleranceCents) {
  const cents = Math.round((pitch - target) * 100)
  return { cents, inTune: Math.abs(cents) <= toleranceCents }
}
