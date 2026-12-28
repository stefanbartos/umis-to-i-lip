// Steps must run one after another, and pause(), next() and stop() change the loop flags
// while a step is being awaited, so these two rules don't fit this file.
/* oxlint-disable no-await-in-loop, no-unmodified-loop-condition */
import { directionById, exerciseById } from './exercises.js'
import { chordFor, planRoots } from './plan.js'

// Runs a warm-up routine: announces each exercise by voice, then plays it on every root
// as it moves by a semitone through the singer's range.
//
// play(exercise, root, chord, signal) and speak(text, signal) do the sound; both resolve when
// finished or as soon as `signal` aborts. phrases is what to say, in the singer's language
// (`speech` in src/i18n). onUpdate(state) receives every change of state:
// { status: 'announcing' | 'playing' | 'paused' | 'done' | 'stopped', exerciseIndex, stepIndex, roots }
//
// Pausing stops the current step; resuming plays that step again from its start.
export function createWarmUpRunner({ routine, range, phrases, play, speak, onUpdate }) {
  let state = { status: 'idle', exerciseIndex: 0, stepIndex: 0, roots: [] }
  let paused = false
  let skipping = false
  let stopped = false
  let current = null // AbortController of the step or announcement in progress
  let wake = null // resolves the wait while paused

  const update = (changes) => {
    state = { ...state, ...changes }
    onUpdate(state)
  }

  const interrupt = () => current?.abort()

  async function waitWhilePaused() {
    while (paused && !stopped && !skipping) {
      await new Promise((resolve) => (wake = resolve))
    }
  }

  async function perform(action) {
    current = new AbortController()
    await action(current.signal)
    const interrupted = current.signal.aborted
    current = null
    return !interrupted
  }

  async function run() {
    for (let i = 0; i < routine.length && !stopped; i++) {
      const exercise = exerciseById(routine[i].exerciseId)
      const direction = directionById(routine[i].direction)
      const roots = planRoots(exercise.pattern, direction.id, range)
      skipping = false

      update({ status: 'announcing', exerciseIndex: i, stepIndex: 0, roots })
      await perform((signal) =>
        speak(`${phrases.exercises[exercise.id]}, ${phrases.directions[direction.id]}.`, signal),
      )

      let step = 0
      while (step < roots.length && !stopped && !skipping) {
        await waitWhilePaused()
        if (stopped || skipping) break
        update({ status: 'playing', stepIndex: step })
        const finished = await perform((signal) =>
          play(exercise, roots[step], chordFor(roots[step]), signal),
        )
        if (finished) step += 1
      }
    }

    if (stopped) return update({ status: 'stopped' })
    update({ status: 'done' })
    await perform((signal) => speak(phrases.done, signal))
  }

  return {
    start() {
      run()
    },
    pause() {
      if (stopped || paused || state.status === 'done') return
      paused = true
      interrupt()
      update({ status: 'paused' })
    },
    resume() {
      if (!paused) return
      paused = false
      wake?.()
    },
    next() {
      skipping = true
      paused = false
      interrupt()
      wake?.()
    },
    stop() {
      stopped = true
      paused = false
      interrupt()
      wake?.()
    },
  }
}
