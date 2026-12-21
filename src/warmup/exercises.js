// The exercise library. A pattern is a melody in semitones above the root;
// the warm-up plays it on every root as it moves by a semitone through the singer's range.
export const EXERCISES = [
  {
    id: 'lip-roll',
    name: 'Lip roll',
    spokenName: 'Bzučanie perami',
    pattern: [0, 2, 4, 5, 7, 5, 4, 2, 0], // 1-2-3-4-5-4-3-2-1
    noteSeconds: 0.35,
  },
  {
    id: 'humming',
    name: 'Humming',
    spokenName: 'Brumendo',
    pattern: [0, 2, 4, 2, 0], // 1-2-3-2-1
    noteSeconds: 0.45,
  },
]

export const DIRECTIONS = [
  { id: 'up', label: 'Up', spoken: 'smerom hore' },
  { id: 'down', label: 'Down', spoken: 'smerom dole' },
  { id: 'up-down', label: 'Up and down', spoken: 'hore a dole' },
]

export function exerciseById(id) {
  return EXERCISES.find((e) => e.id === id) ?? null
}

export function directionById(id) {
  return DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0]
}
