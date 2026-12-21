// The exercise library. A pattern is a melody in semitones above the root;
// the warm-up plays it on every root as it moves by a semitone through the singer's range.
// Names, on screen and spoken, are in src/i18n.
export const EXERCISES = [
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

export const DIRECTIONS = [{ id: 'up' }, { id: 'down' }, { id: 'up-down' }]

export function exerciseById(id) {
  return EXERCISES.find((e) => e.id === id) ?? null
}

export function directionById(id) {
  return DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0]
}
