import { useEffect, useRef, useState } from 'react'
import { useNoteNames } from '../settings/notation.js'
import { usePitch } from '../pitch/usePitch.js'
import { createRangeTracker } from './rangeTracker.js'
import './RangeMeasurement.css'

function semitoneCount({ lowest, highest }) {
  const n = highest - lowest
  return `${n} semitone${n === 1 ? '' : 's'}`
}

// Listens while the singer slides to their lowest and highest note.
// `saved` is the range stored earlier (or null); `onSave` receives { lowest, highest }.
export function RangeMeasurement({ saved, onSave }) {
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
            <p className="range__label">Your range</p>
            <p className="range__result">
              {noteLabel(saved.lowest)} – {noteLabel(saved.highest)}
            </p>
            <p className="range__hint">{semitoneCount(saved)}</p>
          </>
        ) : (
          <p className="range__hint">
            First, let’s find your range. Everything else (warm-up, intonation) is built around it.
          </p>
        )}
        {error && (
          <p className="range__error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="app__button" onClick={begin}>
          {saved ? 'Measure again' : 'Measure my range'}
        </button>
      </section>
    )
  }

  return (
    <section className="range">
      <p className="range__instructions">
        Slide slowly down to your <strong>lowest</strong> note and hold it.
        <br />
        Then slide up to your <strong>highest</strong> note and hold it.
      </p>

      <p className={`range__current${held !== null ? ' range__current--held' : ''}`}>
        {reading ? noteLabel(reading.midi) : '–'}
      </p>
      <p className="range__hint">
        {held !== null ? 'Holding – counted' : 'A note counts once you hold it for a moment.'}
      </p>

      <dl className="range__extremes">
        <div>
          <dt>Lowest</dt>
          <dd>{range ? noteLabel(range.lowest) : '–'}</dd>
        </div>
        <div>
          <dt>Highest</dt>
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
          Save
        </button>
        <button type="button" className="app__button app__button--secondary" onClick={stop}>
          Cancel
        </button>
      </div>
    </section>
  )
}
