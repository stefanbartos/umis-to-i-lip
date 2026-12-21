import { describe, expect, it } from 'vitest'
import { frequencyToNote, midiToFrequency, midiToName } from './notes.js'

describe('frequencyToNote', () => {
  it('names A4 at 440 Hz exactly in tune', () => {
    expect(frequencyToNote(440)).toMatchObject({ name: 'A', octave: 4, midi: 69, cents: 0 })
  })

  it('names middle C', () => {
    expect(frequencyToNote(261.63)).toMatchObject({ name: 'C', octave: 4, cents: 0 })
  })

  it('reports cents sharp and flat', () => {
    // 10 cents sharp / flat of A4
    expect(frequencyToNote(440 * 2 ** (10 / 1200)).cents).toBe(10)
    expect(frequencyToNote(440 * 2 ** (-10 / 1200)).cents).toBe(-10)
  })

  it('rounds to the nearest note past 50 cents', () => {
    expect(frequencyToNote(440 * 2 ** (60 / 1200))).toMatchObject({ name: 'A#', cents: -40 })
  })

  it('handles low voices', () => {
    expect(frequencyToNote(82.41)).toMatchObject({ name: 'E', octave: 2 })
  })
})

describe('midi helpers', () => {
  it('round-trips frequency', () => {
    expect(midiToFrequency(69)).toBe(440)
    expect(midiToFrequency(57)).toBeCloseTo(220)
  })

  it('names octaves starting at C', () => {
    expect(midiToName(59)).toEqual({ name: 'B', octave: 3 })
    expect(midiToName(60)).toEqual({ name: 'C', octave: 4 })
  })
})
