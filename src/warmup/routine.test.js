import { describe, expect, it } from 'vitest'
import { DEFAULT_ROUTINE, loadRoutine, saveRoutine } from './routine.js'

function memoryStorage() {
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) }
}

describe('routine storage', () => {
  it('starts with the default routine', () => {
    expect(loadRoutine(memoryStorage())).toEqual(DEFAULT_ROUTINE)
  })

  it('saves and loads a routine', () => {
    const storage = memoryStorage()
    const routine = [{ exerciseId: 'humming', direction: 'down' }]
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
