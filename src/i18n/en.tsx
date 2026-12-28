import type { LevelId } from '../intonation/levels'
import type { Notation } from '../pitch/notes'
import type { DirectionId, ExerciseId } from '../warmup/exercises'
import { pluralFor } from './plural'

const plural = pluralFor('en')
const semitones = (n: number) => `${n} ${plural(n, { one: 'semitone', other: 'semitones' })}`

export const en = {
  nav: {
    label: 'Sections',
    warmup: 'Warm-up',
    range: 'Range',
    intonation: 'Intonation',
    songs: 'Songs',
    tuner: 'Tuner',
    settings: 'Settings',
  },
  common: {
    start: 'Start',
    stop: 'Stop',
    measureRange: 'Measure my range',
  },
  pitch: {
    inTune: 'In tune',
    flat: 'Flat',
    sharp: 'Sharp',
    cents: (n: number) => `${n} cents`,
  },
  microphone: {
    blocked:
      'Microphone access was blocked. Allow it in the browser’s site settings and try again.',
    notFound: 'No microphone was found. Connect one and try again.',
    busy: 'The microphone is being used by another app.',
    failed: 'The microphone could not be started.',
  },
  tuner: {
    intro: 'Press Start, allow the microphone and sing a note.',
    singNote: 'Sing a note',
  },
  range: {
    yours: 'Your range',
    semitones,
    intro:
      'First, let’s find your range. Everything else (warm-up, intonation) is built around it.',
    measureAgain: 'Measure again',
    slideDown: (
      <>
        Slide slowly down to your <strong>lowest</strong> note and hold it.
      </>
    ),
    slideUp: (
      <>
        Then slide up to your <strong>highest</strong> note and hold it.
      </>
    ),
    counted: 'Holding – counted',
    holdHint: 'A note counts once you hold it for a moment.',
    lowest: 'Lowest',
    highest: 'Highest',
    save: 'Save',
    cancel: 'Cancel',
  },
  intonation: {
    needsRange: 'Intonation training uses notes from your range. Measure it first.',
    difficulty: 'Difficulty',
    levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' } satisfies Record<
      LevelId,
      string
    >,
    levelDetail: (notes: number, cents: number) =>
      `${notes} ${plural(notes, { one: 'note', other: 'notes' })}, ±${cents} cents`,
    keepPlaying: 'Keep the note playing while I sing',
    droneHint:
      'The note keeps sounding until you stop it. Use wired headphones: with speakers, the microphone hears the note instead of you.',
    hint: 'Listen, then sing the notes back, holding each one for a moment. Use wired headphones or speakers: Bluetooth adds a delay.',
    listen: 'Listen…',
    singBack: 'Sing it back – take your time, then press Done',
    score: (inTune: number, total: number) => `${inTune} of ${total} in tune`,
    notSung: 'Not sung',
    next: 'Next',
    tryAgain: 'Try again',
    done: 'Done',
    playAgain: 'Play again',
    changeLevel: 'Change level',
    singAlong: (note: string) => `Sing along: ${note}`,
    nextNote: 'Next note',
    sing: 'Sing…',
    tooLow: 'too low',
    tooHigh: 'too high',
    traceLabel: 'Your voice over time, with the target notes as bands',
  },
  warmup: {
    needsRange: 'The warm-up moves through your range. Measure it first.',
    exercises: { 'lip-roll': 'Lip roll', humming: 'Humming' } satisfies Record<ExerciseId, string>,
    directions: { up: 'Up', down: 'Down', 'up-down': 'Up and down' } satisfies Record<
      DirectionId,
      string
    >,
    noVoice:
      'No English voice was found in this browser, so the spoken guidance may sound off. On macOS, add one in System Settings → Accessibility → Spoken Content.',
    title: 'Your warm-up',
    directionFor: (exercise: string) => `Direction for ${exercise}`,
    moveUp: (exercise: string) => `Move ${exercise} up`,
    moveDown: (exercise: string) => `Move ${exercise} down`,
    remove: (exercise: string) => `Remove ${exercise}`,
    exerciseToAdd: 'Exercise to add',
    addExercise: 'Add exercise',
    done: 'Warm-up done',
    startingNote: 'Starting note',
    counts: (step: number, steps: number, exercise: number, exercises: number) =>
      `Step ${step} of ${steps} · Exercise ${exercise} of ${exercises}`,
    paused: 'Paused',
    getReady: 'Get ready…',
    singAlong: 'Sing along',
    next: (exercise: string) => `Next: ${exercise}`,
    again: 'Again',
    edit: 'Edit warm-up',
    resume: 'Resume',
    pause: 'Pause',
    nextExercise: 'Next exercise',
  },
  // What the voice says during the warm-up.
  speech: {
    exercises: { 'lip-roll': 'Lip roll', humming: 'Humming' } satisfies Record<ExerciseId, string>,
    directions: { up: 'going up', down: 'going down', 'up-down': 'up and down' } satisfies Record<
      DirectionId,
      string
    >,
    done: 'Warm-up complete. Well done!',
  },
  songs: {
    noLyricsYet: 'No lyrics yet',
    allSongs: 'All songs',
    transpose: 'Transpose',
    transposeDown: 'Transpose down a semitone',
    transposeUp: 'Transpose up a semitone',
    originalKey: 'Original key',
    transposedBy: (n: number) => (n > 0 ? '+' : '') + semitones(n),
    reset: 'Reset',
  },
  settings: {
    language: 'Language',
    theme: 'Theme',
    themes: { system: 'Same as my device', light: 'Light', dark: 'Dark' },
    noteNames: 'Note names',
    notations: { scientific: 'International', helmholtz: 'Slovak / Czech' } satisfies Record<
      Notation,
      string
    >,
    notationHint: (middleC: string, example: string) => `Middle C = ${middleC} · e.g. ${example}`,
  },
}

// Every other language must have the same messages.
export type Messages = typeof en
