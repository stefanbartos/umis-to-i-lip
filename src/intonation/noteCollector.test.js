import { describe, expect, it } from 'vitest'
import { HOLD_MS, MAX_GAP_MS, SETTLE_MS, createNoteCollector, scoreNote } from './noteCollector.js'

const FRAME = 33
const note = (midi, cents = 0) => ({ midi, cents })

// Feeds readings every frame; returns [collected notes, time after].
function sing(collector, readingAt, from, duration) {
  const collected = []
  let t = from
  for (; t < from + duration; t += FRAME) {
    const result = collector.update(readingAt(t - from), t)
    if (result) collected.push(result.pitch)
  }
  return [collected, t]
}

describe('createNoteCollector', () => {
  it('collects a held note once', () => {
    const c = createNoteCollector()
    const [notes] = sing(c, () => note(60, 10), 0, 2000)
    expect(notes).toHaveLength(1)
    expect(notes[0]).toBeCloseTo(60.1)
  })

  it('ignores the slide onto the note', () => {
    const c = createNoteCollector()
    // Starts 40 cents flat, settles on pitch after 100 ms.
    const [notes] = sing(c, (t) => (t < SETTLE_MS - 50 ? note(60, -40) : note(60)), 0, HOLD_MS + 100)
    expect(notes[0]).toBeCloseTo(60, 1)
  })

  it('does not collect a note held too briefly', () => {
    const c = createNoteCollector()
    const [notes] = sing(c, () => note(60), 0, HOLD_MS - 100)
    expect(notes).toHaveLength(0)
  })

  it('collects a sequence of different notes', () => {
    const c = createNoteCollector()
    let t = 0
    const all = []
    for (const midi of [60, 64, 67]) {
      const [notes, after] = sing(c, () => note(midi), t, HOLD_MS + 200)
      all.push(...notes)
      t = after
    }
    expect(all.map(Math.round)).toEqual([60, 64, 67])
  })

  it('collects a repeated note after a pause', () => {
    const c = createNoteCollector()
    let [first, t] = sing(c, () => note(60), 0, HOLD_MS + 100)
    ;[, t] = sing(c, () => null, t, MAX_GAP_MS + 100)
    const [second] = sing(c, () => note(60), t, HOLD_MS + 100)
    expect([...first, ...second]).toHaveLength(2)
  })
})

describe('scoreNote', () => {
  it('measures cents from the target', () => {
    expect(scoreNote(60, 60.12, 15)).toEqual({ cents: 12, inTune: true })
    expect(scoreNote(60, 59.8, 15)).toEqual({ cents: -20, inTune: false })
  })
})
