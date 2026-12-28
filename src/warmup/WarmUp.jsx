import { useEffect, useRef, useState } from 'react'
import { playPattern, unlockAudio } from '../audio/player.js'
import { useLanguage } from '../i18n/language.js'
import { useNoteNames } from '../settings/notation.js'
import { RoutineEditor } from './RoutineEditor.jsx'
import { loadRoutine, saveRoutine } from './routine.js'
import { createWarmUpRunner } from './runner.js'
import { hasVoice, prepareSpeech, speak } from './speech.js'
import './WarmUp.css'

// The warm-up screen: exercise at the top, progress in the middle, a few large buttons at the bottom.
// It doesn't use the microphone and doesn't judge intonation: it's for warming up.
export function WarmUp({ range, onMeasureRange }) {
  const { locale, messages } = useLanguage()
  const { common, warmup: t } = messages
  const { label: noteLabel } = useNoteNames()
  const [routine, setRoutine] = useState(loadRoutine)
  const [state, setState] = useState(null) // runner state, null when not running
  const runner = useRef(null)
  const [voiceFound, setVoiceFound] = useState(() => hasVoice(locale))

  useEffect(() => {
    prepareSpeech()
    // Voices can arrive after the page loads.
    const onVoices = () => setVoiceFound(hasVoice(locale))
    globalThis.speechSynthesis?.addEventListener('voiceschanged', onVoices)
    return () => {
      globalThis.speechSynthesis?.removeEventListener('voiceschanged', onVoices)
      runner.current?.stop()
    }
  }, [locale])

  const updateRoutine = (next) => setRoutine(saveRoutine(next))

  const start = () => {
    unlockAudio() // while the click still counts as a user gesture
    runner.current?.stop()
    runner.current = createWarmUpRunner({
      routine,
      range,
      phrases: messages.speech,
      play: playPattern,
      speak: (text, signal) => speak(text, locale, signal),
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
        <p className="warmup__hint">{t.needsRange}</p>
        <button type="button" className="app__button" onClick={onMeasureRange}>
          {common.measureRange}
        </button>
      </section>
    )
  }

  if (!state || state.status === 'stopped') {
    return (
      <section className="warmup">
        <RoutineEditor routine={routine} onChange={updateRoutine} />
        {!voiceFound && <p className="warmup__hint">{t.noVoice}</p>}
        <button type="button" className="app__button" onClick={start}>
          {common.start}
        </button>
      </section>
    )
  }

  const item = routine[state.exerciseIndex]
  const nextItem = routine[state.exerciseIndex + 1]
  const done = state.status === 'done'
  const paused = state.status === 'paused'

  return (
    <section className="warmup warmup--running">
      <h2 className="warmup__exercise">
        {done
          ? t.done
          : `${t.exercises[item.exerciseId]}: ${t.directions[item.direction].toLowerCase()}`}
      </h2>

      {!done && (
        <div className="warmup__progress">
          <p className="warmup__key">
            <span className="warmup__key-label">{t.startingNote}</span>
            {noteLabel(state.roots[state.stepIndex])}
          </p>
          <progress
            max={state.roots.length}
            value={state.stepIndex + (state.status === 'playing' ? 1 : 0)}
          />
          <p className="warmup__counts">
            {t.counts(
              state.stepIndex + 1,
              state.roots.length,
              state.exerciseIndex + 1,
              routine.length,
            )}
          </p>
          <p className="warmup__status" aria-live="polite">
            {paused ? t.paused : state.status === 'announcing' ? t.getReady : t.singAlong}
          </p>
          {nextItem && <p className="warmup__next">{t.next(t.exercises[nextItem.exerciseId])}</p>}
        </div>
      )}

      <div className="warmup__actions">
        {done ? (
          <>
            <button type="button" className="app__button" onClick={start}>
              {t.again}
            </button>
            <button type="button" className="app__button app__button--secondary" onClick={stop}>
              {t.edit}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="app__button"
              onClick={() => (paused ? runner.current.resume() : runner.current.pause())}
            >
              {paused ? t.resume : t.pause}
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={() => runner.current.next()}
            >
              {t.nextExercise}
            </button>
            <button type="button" className="app__button app__button--secondary" onClick={stop}>
              {common.stop}
            </button>
          </>
        )}
      </div>
    </section>
  )
}
