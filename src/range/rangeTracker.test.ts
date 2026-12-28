import { describe, expect, it } from 'vitest'
import { HOLD_MS, MAX_GAP_MS, createRangeTracker } from './rangeTracker'

type Tracker = ReturnType<typeof createRangeTracker>
type Sung = Parameters<Tracker['update']>[0]

const FRAME = 33 // ~30 readings a second

const note = (midi: number, cents = 0) => ({ midi, cents })

// Feed `reading` every frame from `from` for `duration` ms. Returns the time after.
function sing(tracker: Tracker, reading: Sung, from: number, duration: number) {
  let t = from
  for (; t < from + duration; t += FRAME) tracker.update(reading, t)
  return t
}

describe('createRangeTracker', () => {
  it('has no range before anything is held', () => {
    expect(createRangeTracker().range).toBeNull()
  })

  it('counts a note held long enough', () => {
    const tracker = createRangeTracker()
    sing(tracker, note(48), 0, HOLD_MS + 100)
    expect(tracker.range).toEqual({ lowest: 48, highest: 48 })
  })

  it('ignores a note that is too short (a glitch or octave jump)', () => {
    const tracker = createRangeTracker()
    let t = sing(tracker, note(48), 0, HOLD_MS + 100)
    t = sing(tracker, note(60), t, 100)
    sing(tracker, note(48), t, 100)
    expect(tracker.range).toEqual({ lowest: 48, highest: 48 })
  })

  it('tracks the lowest and highest held notes', () => {
    const tracker = createRangeTracker()
    let t = 0
    for (const midi of [55, 50, 45, 52, 60, 67, 64]) t = sing(tracker, note(midi), t, HOLD_MS + 100)
    expect(tracker.range).toEqual({ lowest: 45, highest: 67 })
  })

  it('lets vibrato wobble around a held note', () => {
    const tracker = createRangeTracker()
    let t = 0
    // Vibrato crossing into the neighbouring note's territory and back.
    for (let i = 0; i < 20; i++, t += FRAME) {
      tracker.update(i % 2 ? note(58, 40) : note(59, -40), t)
    }
    const { lowest, highest } = tracker.range ?? { lowest: NaN, highest: NaN }
    expect(highest - lowest).toBeLessThanOrEqual(1)
  })

  it('reports the held note while it is held', () => {
    const tracker = createRangeTracker()
    expect(tracker.update(note(50), 0)).toBeNull()
    expect(tracker.update(note(50), HOLD_MS)).toBe(50)
  })

  it('restarts the hold after a long silence', () => {
    const tracker = createRangeTracker()
    tracker.update(note(50), 0)
    tracker.update(null, MAX_GAP_MS + 50)
    expect(tracker.update(note(50), HOLD_MS + 10)).toBeNull()
    expect(tracker.range).toBeNull()
  })

  it('resets', () => {
    const tracker = createRangeTracker()
    sing(tracker, note(48), 0, HOLD_MS + 100)
    tracker.reset()
    expect(tracker.range).toBeNull()
  })
})
