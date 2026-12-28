import { describe, expect, it } from 'vitest'
import { MIN_NOTE_MS, SETTLE_MS, createNoteCollector, scoreNote } from './noteCollector'

type Collector = ReturnType<typeof createNoteCollector>
type Sung = Parameters<Collector['update']>[0]

const FRAME = 33
const note = (midi: number, cents = 0) => ({ midi, cents })

// Feeds a reading every frame for `duration` ms; returns [finished notes, time after].
function sing(
  collector: Collector,
  readingAt: (elapsed: number) => Sung,
  from: number,
  duration: number,
): [finished: number[], after: number] {
  const finished: number[] = []
  let t = from
  for (; t < from + duration; t += FRAME) {
    const result = collector.update(readingAt(t - from), t)
    if (result) finished.push(result.pitch)
  }
  return [finished, t]
}

// Singer stops: one null reading.
const silence = (collector: Collector, t: number) => collector.update(null, t)?.pitch

describe('createNoteCollector', () => {
  it('finishes a note when the singer stops', () => {
    const c = createNoteCollector()
    const [during, t] = sing(c, () => note(60, 10), 0, 2000)
    expect(during).toHaveLength(0)
    expect(silence(c, t)).toBeCloseTo(60.1)
  })

  it('lets a note be held for a long time and averages all of it', () => {
    const c = createNoteCollector()
    // 4 s at 60 +20 cents, then 4 s at 60 -20 cents: one note, about in tune on average.
    let [, t] = sing(c, () => note(60, 20), 0, 4000)
    ;[, t] = sing(c, () => note(60, -20), t, 4000)
    expect(silence(c, t)).toBeCloseTo(60, 1)
  })

  it('ignores the slide onto the note', () => {
    const c = createNoteCollector()
    const [, t] = sing(
      c,
      (elapsed) => (elapsed < SETTLE_MS - 50 ? note(60, -40) : note(60)),
      0,
      MIN_NOTE_MS + 100,
    )
    expect(silence(c, t)).toBeCloseTo(60, 1)
  })

  it('drops a note held too briefly', () => {
    const c = createNoteCollector()
    const [, t] = sing(c, () => note(60), 0, MIN_NOTE_MS - 100)
    expect(silence(c, t)).toBeUndefined()
  })

  it('finishes a note when the singer moves to another one', () => {
    const c = createNoteCollector()
    const all: (number | undefined)[] = []
    let t = 0
    for (const midi of [60, 64, 67]) {
      const [finished, after] = sing(c, () => note(midi), t, MIN_NOTE_MS + 200)
      all.push(...finished)
      t = after
    }
    all.push(silence(c, t))
    expect(all.map((pitch) => Math.round(pitch ?? NaN))).toEqual([60, 64, 67])
  })

  it('collects a repeated note after a pause', () => {
    const c = createNoteCollector()
    let [, t] = sing(c, () => note(60), 0, MIN_NOTE_MS + 100)
    const first = silence(c, t)
    ;[, t] = sing(c, () => note(60), t + 300, MIN_NOTE_MS + 100)
    expect([first, silence(c, t)].map((pitch) => Math.round(pitch ?? NaN))).toEqual([60, 60])
  })

  it('flushes the note being sung', () => {
    const c = createNoteCollector()
    sing(c, () => note(62), 0, MIN_NOTE_MS + 100)
    expect(c.holding).toBe(true)
    expect(c.flush()?.pitch).toBeCloseTo(62)
    expect(c.holding).toBe(false)
  })
})

describe('scoreNote', () => {
  it('measures cents from the target', () => {
    expect(scoreNote(60, 60.12, 15)).toEqual({ cents: 12, inTune: true })
    expect(scoreNote(60, 59.8, 15)).toEqual({ cents: -20, inTune: false })
  })
})
