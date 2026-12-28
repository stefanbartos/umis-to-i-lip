// Difficulty levels for intonation training.
// notes: how many notes the app plays and the singer repeats.
// toleranceCents: how far from the target still counts as in tune.
// maxInterval: the largest jump (in semitones) between neighbouring notes.
export type LevelId = 'easy' | 'medium' | 'hard' | 'expert'

export interface Level {
  id: LevelId
  notes: number
  toleranceCents: number
  maxInterval: number
}

export const LEVELS: Level[] = [
  { id: 'easy', notes: 1, toleranceCents: 25, maxInterval: 0 },
  { id: 'medium', notes: 2, toleranceCents: 20, maxInterval: 5 },
  { id: 'hard', notes: 3, toleranceCents: 15, maxInterval: 7 },
  { id: 'expert', notes: 4, toleranceCents: 10, maxInterval: 12 },
]

export function levelById(id: string): Level {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0]
}
