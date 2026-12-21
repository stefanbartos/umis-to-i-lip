import { useEffect, useRef, useState } from 'react'
import { playPattern, unlockAudio } from '../audio/player.js'
import { useNoteNames } from '../settings/notation.js'
import { directionById, exerciseById } from './exercises.js'
import { RoutineEditor } from './RoutineEditor.jsx'
import { loadRoutine, saveRoutine } from './routine.js'
import { createWarmUpRunner } from './runner.js'
import { hasSlovakVoice, prepareSpeech, speak } from './speech.js'
import './WarmUp.css'

// The warm-up screen: exercise at the top, progress in the middle, a few large buttons at the bottom.
// It doesn't use the microphone and doesn't judge intonation: it's for warming up.
export function WarmUp({ range, onMeasureRange }) {
  const { label: noteLabel } = useNoteNames()
  const [routine, setRoutine] = useState(loadRoutine)
  const [state, setState] = useState(null) // runner state, null when not running
  const runner = useRef(null)
  const [slovakVoice, setSlovakVoice] = useState(hasSlovakVoice)

  useEffect(() => {
    prepareSpeech()
    // Voices can arrive after the page loads.
    const onVoices = () => setSlovakVoice(hasSlovakVoice())
    globalThis.speechSynthesis?.addEventListener('voiceschanged', onVoices)
    return () => {
      globalThis.speechSynthesis?.removeEventListener('voiceschanged', onVoices)
      runner.current?.stop()
    }
  }, [])

  const updateRoutine = (next) => setRoutine(saveRoutine(next))

  const start = () => {
    unlockAudio() // while the click still counts as a user gesture
    runner.current?.stop()
    runner.current = createWarmUpRunner({
      routine,
      range,
      play: playPattern,
      speak,
      onUpdate: setState,
    })
    runner.current.start()
  }

  const stop = () => {
    runner.current?.stop()
    runner.current = null
    setState(null)
  }

  if (!range) {
    return (
      <section className="warmup">
        <p className="warmup__hint">The warm-up moves through your range. Measure it first.</p>
        <button type="button" className="app__button" onClick={onMeasureRange}>
          Measure my range
        </button>
      </section>
    )
  }

  if (!state || state.status === 'stopped') {
    return (
      <section className="warmup">
        <RoutineEditor routine={routine} onChange={updateRoutine} />
        {!slovakVoice && (
          <p className="warmup__hint">
            No Slovak voice was found in this browser, so the spoken guidance may sound off. On
            macOS, add one in System Settings → Accessibility → Spoken Content.
          </p>
        )}
        <button type="button" className="app__button" onClick={start}>
          Start
        </button>
      </section>
    )
  }

  const item = routine[state.exerciseIndex]
  const exercise = exerciseById(item.exerciseId)
  const direction = directionById(item.direction)
  const nextItem = routine[state.exerciseIndex + 1]
  const done = state.status === 'done'
  const paused = state.status === 'paused'

  return (
    <section className="warmup warmup--running">
      <h2 className="warmup__exercise">
        {done ? 'Warm-up done' : `${exercise.name}: ${direction.label.toLowerCase()}`}
      </h2>

      {!done && (
        <div className="warmup__progress">
          <p className="warmup__key">
            <span className="warmup__key-label">Starting note</span>
            {noteLabel(state.roots[state.stepIndex])}
          </p>
          <progress
            max={state.roots.length}
            value={state.stepIndex + (state.status === 'playing' ? 1 : 0)}
          />
          <p className="warmup__counts">
            Step {state.stepIndex + 1} of {state.roots.length} · Exercise {state.exerciseIndex + 1}{' '}
            of {routine.length}
          </p>
          <p className="warmup__status" aria-live="polite">
            {paused ? 'Paused' : state.status === 'announcing' ? 'Get ready…' : 'Sing along'}
          </p>
          {nextItem && (
            <p className="warmup__next">Next: {exerciseById(nextItem.exerciseId).name}</p>
          )}
        </div>
      )}

      <div className="warmup__actions">
        {done ? (
          <>
            <button type="button" className="app__button" onClick={start}>
              Again
            </button>
            <button type="button" className="app__button app__button--secondary" onClick={stop}>
              Edit warm-up
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="app__button"
              onClick={() => (paused ? runner.current.resume() : runner.current.pause())}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={() => runner.current.next()}
            >
              Next exercise
            </button>
            <button type="button" className="app__button app__button--secondary" onClick={stop}>
              Stop
            </button>
          </>
        )}
      </div>
    </section>
  )
}
