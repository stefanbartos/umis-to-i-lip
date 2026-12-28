import { DIRECTIONS, exerciseById, type DirectionId, type ExerciseId } from './exercises.ts'

export interface RoutineItem {
  exerciseId: ExerciseId
  direction: DirectionId
}

// A routine is a list of exercises, each with its direction, kept in the browser.
export type Routine = RoutineItem[]

const KEY = 'lip.routine'

export const DEFAULT_ROUTINE: Routine = [
  { exerciseId: 'lip-roll', direction: 'up-down' },
  { exerciseId: 'humming', direction: 'up' },
]

const isValidItem = (item: Partial<RoutineItem> | null) =>
  exerciseById(item?.exerciseId) !== null && DIRECTIONS.some((d) => d.id === item?.direction)

export function loadRoutine(storage: Pick<Storage, 'getItem'> = globalThis.localStorage): Routine {
  try {
    const value = JSON.parse(storage.getItem(KEY) ?? 'null')
    if (Array.isArray(value) && value.length > 0 && value.every(isValidItem)) return value
  } catch {
    // Missing or broken data: use the default.
  }
  return DEFAULT_ROUTINE
}

export function saveRoutine(
  routine: Routine,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): Routine {
  storage.setItem(KEY, JSON.stringify(routine))
  return routine
}
