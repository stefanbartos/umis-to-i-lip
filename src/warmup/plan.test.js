import { describe, expect, it } from 'vitest'
import { EDGE_MARGIN, chordFor, planRoots } from './plan.js'

const fifth = [0, 2, 4, 5, 7, 5, 4, 2, 0]
const range = { lowest: 40, highest: 64 } // E2 – E4

describe('planRoots', () => {
  it('goes up by semitones, keeping the pattern inside the range minus the margins', () => {
    const roots = planRoots(fifth, 'up', range)
    expect(roots[0]).toBe(40 + EDGE_MARGIN)
    expect(roots.at(-1) + 7).toBe(64 - EDGE_MARGIN)
    roots.slice(1).forEach((r, i) => expect(r - roots[i]).toBe(1))
  })

  it('goes down from the top', () => {
    expect(planRoots(fifth, 'down', range)).toEqual(planRoots(fifth, 'up', range).toReversed())
  })

  it('goes up and back down without repeating the top', () => {
    const up = planRoots(fifth, 'up', range)
    const upDown = planRoots(fifth, 'up-down', range)
    expect(upDown).toHaveLength(up.length * 2 - 1)
    expect(upDown[0]).toBe(upDown.at(-1))
    expect(Math.max(...upDown)).toBe(up.at(-1))
  })

  it('sings a too-narrow range once, inside the range', () => {
    expect(planRoots(fifth, 'up', { lowest: 60, highest: 68 })).toEqual([61])
    expect(planRoots(fifth, 'up', { lowest: 60, highest: 64 })).toEqual([60])
  })
})

describe('chordFor', () => {
  it('plays a major triad an octave below the root', () => {
    expect(chordFor(60)).toEqual([48, 52, 55])
  })

  it('stays at the root when an octave lower would be too low', () => {
    expect(chordFor(45)).toEqual([45, 49, 52])
  })
})
