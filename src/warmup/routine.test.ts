import { describe, expect, it } from 'vitest'
import { memoryStorage } from '../testing/memoryStorage'
import { DEFAULT_ROUTINE, loadRoutine, saveRoutine, type Routine } from './routine'

describe('routine storage', () => {
  it('starts with the default routine', () => {
    expect(loadRoutine(memoryStorage())).toEqual(DEFAULT_ROUTINE)
  })

  it('saves and loads a routine', () => {
    const storage = memoryStorage()
    const routine: Routine = [{ exerciseId: 'humming', direction: 'down' }]
    saveRoutine(routine, storage)
    expect(loadRoutine(storage)).toEqual(routine)
  })

  it('falls back to the default for unknown exercises or broken data', () => {
    const storage = memoryStorage()
    storage.setItem('lip.routine', JSON.stringify([{ exerciseId: 'nope', direction: 'up' }]))
    expect(loadRoutine(storage)).toEqual(DEFAULT_ROUTINE)
    storage.setItem('lip.routine', '{')
    expect(loadRoutine(storage)).toEqual(DEFAULT_ROUTINE)
  })
})
