import type { Range } from '../range/storage.ts'
import type { DirectionId } from './exercises.ts'

// Notes this close to the edge of the singer's range are left out of the warm-up:
// the extremes are strenuous for a voice that is only warming up.
export const EDGE_MARGIN = 2

// The roots (MIDI notes) an exercise is played on, one semitone apart, in the order they're sung.
// Patterns start at 0 (the root). The whole pattern stays inside the range minus the margin at both ends.
export function planRoots(
  pattern: number[],
  direction: DirectionId,
  { lowest, highest }: Range,
): number[] {
  const span = Math.max(...pattern)
  const low = lowest + EDGE_MARGIN
  const high = highest - EDGE_MARGIN - span

  // Range too narrow for the pattern with margins: sing it once, inside the range if it fits.
  if (high < low) return [Math.max(lowest, highest - span)]

  const up: number[] = []
  for (let root = low; root <= high; root++) up.push(root)
  if (direction === 'down') return up.toReversed()
  if (direction === 'up-down') return [...up, ...up.slice(0, -1).toReversed()]
  return up
}

// The notes the accompaniment plays under a pattern: a triad on the root,
// an octave lower when that isn't too low to sound clear.
const LOWEST_CHORD_NOTE = 40 // E2
export function chordFor(root: number): number[] {
  const base = root - 12 >= LOWEST_CHORD_NOTE ? root - 12 : root
  return [base, base + 4, base + 7]
}
