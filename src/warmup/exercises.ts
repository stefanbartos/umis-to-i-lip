export type ExerciseId = 'lip-roll' | 'humming'
export type DirectionId = 'up' | 'down' | 'up-down'

export interface Exercise {
  id: ExerciseId
  pattern: number[]
  noteSeconds: number
}

export interface Direction {
  id: DirectionId
}

// The exercise library. A pattern is a melody in semitones above the root;
// the warm-up plays it on every root as it moves by a semitone through the singer's range.
// Names, on screen and spoken, are in src/i18n.
export const EXERCISES: Exercise[] = [
  {
    id: 'lip-roll',
    pattern: [0, 2, 4, 5, 7, 5, 4, 2, 0], // 1-2-3-4-5-4-3-2-1
    noteSeconds: 0.35,
  },
  {
    id: 'humming',
    pattern: [0, 2, 4, 2, 0], // 1-2-3-2-1
    noteSeconds: 0.45,
  },
]

export const DIRECTIONS: Direction[] = [{ id: 'up' }, { id: 'down' }, { id: 'up-down' }]

export function exerciseById(id: ExerciseId): Exercise
export function exerciseById(id: unknown): Exercise | null
export function exerciseById(id: unknown) {
  return EXERCISES.find((e) => e.id === id) ?? null
}

export function directionById(id: string): Direction {
  return DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0]
}
