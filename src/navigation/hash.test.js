import { describe, expect, it } from 'vitest'
import { viewFromHash } from './hash.js'

const IDS = ['range', 'intonation', 'songs', 'tuner', 'settings']

describe('viewFromHash', () => {
  it.each([
    ['#tuner', 'tuner'],
    ['#/intonation', 'intonation'],
    ['#Songs', 'songs'],
    ['#range', 'range'],
    ['#settings', 'settings'],
  ])('reads %s as %s', (hash, view) => expect(viewFromHash(hash, IDS)).toBe(view))

  it.each(['', '#', '#warmup', '#/', '#tuner/extra'])('ignores %j', (hash) =>
    expect(viewFromHash(hash, IDS)).toBeNull(),
  )
})
