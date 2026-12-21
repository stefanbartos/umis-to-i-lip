// Difficulty levels for intonation training.
// notes: how many notes the app plays and the singer repeats.
// toleranceCents: how far from the target still counts as in tune.
// maxInterval: the largest jump (in semitones) between neighbouring notes.
export const LEVELS = [
  { id: 'easy', label: 'Easy', notes: 1, toleranceCents: 25, maxInterval: 0 },
  { id: 'medium', label: 'Medium', notes: 2, toleranceCents: 20, maxInterval: 5 },
  { id: 'hard', label: 'Hard', notes: 3, toleranceCents: 15, maxInterval: 7 },
  { id: 'expert', label: 'Expert', notes: 4, toleranceCents: 10, maxInterval: 12 },
]

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0]
}
