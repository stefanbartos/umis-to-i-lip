import type { Range } from '../range/storage.ts'
import type { Level } from './levels.ts'

// Notes this close to the edge of the singer's range are avoided:
// the extremes are hard to sing in tune, and intonation is what's being trained.
export const EDGE_MARGIN = 2

// The part of the range to pick notes from.
export function usableRange({ lowest, highest }: Range): Range {
  if (highest - lowest > 2 * EDGE_MARGIN + 4) {
    return { lowest: lowest + EDGE_MARGIN, highest: highest - EDGE_MARGIN }
  }
  return { lowest, highest }
}

function randomInt(min: number, max: number, random: () => number) {
  return min + Math.floor(random() * (max - min + 1))
}

// Picks `level.notes` MIDI notes inside the range. Neighbouring notes are at most
// `level.maxInterval` semitones apart and never repeat (a repeat is hard to tell apart when sung).
export function pickNotes(
  range: Range,
  level: Pick<Level, 'notes' | 'maxInterval'>,
  random: () => number = Math.random,
): number[] {
  const { lowest, highest } = usableRange(range)
  const notes = [randomInt(lowest, highest, random)]

  while (notes.length < level.notes) {
    const previous = notes[notes.length - 1]
    const min = Math.max(lowest, previous - level.maxInterval)
    const max = Math.min(highest, previous + level.maxInterval)
    if (min === max) break // range too narrow to move anywhere
    let next = previous
    while (next === previous) next = randomInt(min, max, random)
    notes.push(next)
  }
  return notes
}
