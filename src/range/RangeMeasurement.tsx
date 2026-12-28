import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../i18n/language'
import { useNoteNames } from '../settings/notation'
import { usePitch } from '../pitch/usePitch'
import { createRangeTracker } from './rangeTracker'
import type { Range } from './storage'
import './RangeMeasurement.css'

interface Props {
  saved: Range | null
  onSave: (range: Range) => void
}

// Listens while the singer slides to their lowest and highest note.
// `saved` is the range stored earlier (or null).
export function RangeMeasurement({ saved, onSave }: Props) {
  const { common, range: t } = useMessages()
  const { label: noteLabel } = useNoteNames()
  const { status, error, reading, start, stop } = usePitch()
  const tracker = useRef<ReturnType<typeof createRangeTracker> | null>(null)
  const [range, setRange] = useState<Range | null>(null)
  const [held, setHeld] = useState<number | null>(null)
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
    if (!range) return
    stop()
    onSave(range)
  }

  if (!listening && status !== 'starting') {
    return (
      <section className="screen">
        {saved ? (
          <>
            <p className="hint">{t.yours}</p>
            <p className="range__result">
              {noteLabel(saved.lowest)} – {noteLabel(saved.highest)}
            </p>
            <p className="hint">{t.semitones(saved.highest - saved.lowest)}</p>
          </>
        ) : (
          <p className="hint">{t.intro}</p>
        )}
        {error && (
          <p className="error" role="alert">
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
    <section className="screen">
      <p className="range__instructions">
        {t.slideDown}
        <br />
        {t.slideUp}
      </p>

      <p className={`range__current${held !== null ? ' range__current--held' : ''}`}>
        {reading ? noteLabel(reading.midi) : '–'}
      </p>
      <p className="hint">{held !== null ? t.counted : t.holdHint}</p>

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

      <div className="actions">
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
