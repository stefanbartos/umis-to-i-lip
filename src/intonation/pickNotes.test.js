import { describe, expect, it } from 'vitest'
import { LEVELS } from './levels.js'
import { EDGE_MARGIN, pickNotes, usableRange } from './pickNotes.js'

// Deterministic pseudo-random numbers for repeatable tests.
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const range = { lowest: 40, highest: 67 }

describe('pickNotes', () => {
  it.each(LEVELS)('$label: right count, inside the range, small enough jumps', (level) => {
    const random = seeded(7)
    const inner = usableRange(range)
    for (let i = 0; i < 200; i++) {
      const notes = pickNotes(range, level, random)
      expect(notes).toHaveLength(level.notes)
      for (const n of notes) {
        expect(n).toBeGreaterThanOrEqual(inner.lowest)
        expect(n).toBeLessThanOrEqual(inner.highest)
      }
      for (let j = 1; j < notes.length; j++) {
        expect(notes[j]).not.toBe(notes[j - 1])
        expect(Math.abs(notes[j] - notes[j - 1])).toBeLessThanOrEqual(level.maxInterval)
      }
    }
  })

  it('keeps away from the edges of a wide range', () => {
    expect(usableRange(range)).toEqual({ lowest: 40 + EDGE_MARGIN, highest: 67 - EDGE_MARGIN })
  })

  it('uses the whole range when it is narrow', () => {
    expect(usableRange({ lowest: 60, highest: 65 })).toEqual({ lowest: 60, highest: 65 })
  })
})
