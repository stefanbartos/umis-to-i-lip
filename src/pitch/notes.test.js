import { describe, expect, it } from 'vitest'
import { frequencyToNote, midiToFrequency, midiToLabel, midiToName, noteParts } from './notes.js'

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

describe('midiToLabel', () => {
  it('writes scientific pitch notation', () => {
    expect(midiToLabel(60, 'scientific')).toBe('C4')
    expect(midiToLabel(70, 'scientific')).toBe('A#4')
    expect(midiToLabel(40, 'scientific')).toBe('E2')
  })

  it('writes Helmholtz notation with h and -is', () => {
    expect(midiToLabel(60, 'helmholtz')).toBe('c1') // middle C
    expect(midiToLabel(69, 'helmholtz')).toBe('a1') // 440 Hz
    expect(midiToLabel(71, 'helmholtz')).toBe('h1')
    expect(midiToLabel(70, 'helmholtz')).toBe('ais1')
    expect(midiToLabel(72, 'helmholtz')).toBe('c2')
    expect(midiToLabel(54, 'helmholtz')).toBe('fis') // small octave
    expect(midiToLabel(43, 'helmholtz')).toBe('G') // great octave
    expect(midiToLabel(37, 'helmholtz')).toBe('Cis')
    expect(midiToLabel(35, 'helmholtz')).toBe('H₁') // contra octave
    expect(midiToLabel(23, 'helmholtz')).toBe('H₂') // subcontra
  })

  it('splits a note into name and octave mark', () => {
    expect(noteParts(60, 'scientific')).toEqual({ name: 'C', mark: '4', below: false })
    expect(noteParts(60, 'helmholtz')).toEqual({ name: 'c', mark: '1', below: false })
    expect(noteParts(35, 'helmholtz')).toEqual({ name: 'H', mark: '1', below: true })
  })
})
