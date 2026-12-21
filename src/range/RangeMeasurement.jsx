import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../i18n/language.js'
import { useNoteNames } from '../settings/notation.js'
import { usePitch } from '../pitch/usePitch.js'
import { createRangeTracker } from './rangeTracker.js'
import './RangeMeasurement.css'

// Listens while the singer slides to their lowest and highest note.
// `saved` is the range stored earlier (or null); `onSave` receives { lowest, highest }.
export function RangeMeasurement({ saved, onSave }) {
  const { common, range: t } = useMessages()
  const { label: noteLabel } = useNoteNames()
  const { status, error, reading, start, stop } = usePitch()
  const tracker = useRef(null)
  const [range, setRange] = useState(null)
  const [held, setHeld] = useState(null)
  const listening = status === 'listening'

  useEffect(() => {
    if (!listening) return
    tracker.current ??= createRangeTracker()
    setHeld(tracker.current.update(reading, performance.now()))
    setRange(tracker.current.range)
  }, [reading, listening])

  const begin = () => {
    tracker.current = createRangeTracker()
    setRange(null)
    setHeld(null)
    start()
  }

  const save = () => {
    stop()
    onSave(range)
  }

  if (!listening && status !== 'starting') {
    return (
      <section className="range">
        {saved ? (
          <>
            <p className="range__label">{t.yours}</p>
            <p className="range__result">
              {noteLabel(saved.lowest)} – {noteLabel(saved.highest)}
            </p>
            <p className="range__hint">{t.semitones(saved.highest - saved.lowest)}</p>
          </>
        ) : (
          <p className="range__hint">{t.intro}</p>
        )}
        {error && (
          <p className="range__error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="app__button" onClick={begin}>
          {saved ? t.measureAgain : common.measureRange}
        </button>
      </section>
    )
  }

  return (
    <section className="range">
      <p className="range__instructions">
        {t.slideDown}
        <br />
        {t.slideUp}
      </p>

      <p className={`range__current${held !== null ? ' range__current--held' : ''}`}>
        {reading ? noteLabel(reading.midi) : '–'}
      </p>
      <p className="range__hint">{held !== null ? t.counted : t.holdHint}</p>

      <dl className="range__extremes">
        <div>
          <dt>{t.lowest}</dt>
          <dd>{range ? noteLabel(range.lowest) : '–'}</dd>
        </div>
        <div>
          <dt>{t.highest}</dt>
          <dd>{range ? noteLabel(range.highest) : '–'}</dd>
        </div>
      </dl>

      <div className="range__actions">
        <button
          type="button"
          className="app__button"
          onClick={save}
          disabled={!range || range.lowest === range.highest}
        >
          {t.save}
        </button>
        <button type="button" className="app__button app__button--secondary" onClick={stop}>
          {t.cancel}
        </button>
      </div>
    </section>
  )
}
