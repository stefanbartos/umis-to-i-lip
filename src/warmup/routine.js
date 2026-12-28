import { DIRECTIONS, exerciseById } from './exercises.js'

// A routine is a list of { exerciseId, direction }, kept in the browser.
const KEY = 'lip.routine'

export const DEFAULT_ROUTINE = [
  { exerciseId: 'lip-roll', direction: 'up-down' },
  { exerciseId: 'humming', direction: 'up' },
]

const isValidItem = (item) =>
  exerciseById(item?.exerciseId) !== null && DIRECTIONS.some((d) => d.id === item?.direction)

export function loadRoutine(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(KEY))
    if (Array.isArray(value) && value.length > 0 && value.every(isValidItem)) return value
  } catch {
    // Missing or broken data: use the default.
  }
  return DEFAULT_ROUTINE
}

export function saveRoutine(routine, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(routine))
  return routine
}
