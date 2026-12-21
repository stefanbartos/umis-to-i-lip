import { useEffect, useRef, useState } from 'react'
import { playNotes, unlockAudio } from '../audio/player.js'
import { Scale } from '../components/Tuner.jsx'
import { midiToLabel } from '../pitch/notes.js'
import { usePitch } from '../pitch/usePitch.js'
import { LEVELS, levelById } from './levels.js'
import { createNoteCollector, scoreNote } from './noteCollector.js'
import { pickNotes } from './pickNotes.js'
import { PitchTrace } from './PitchTrace.jsx'
import './IntonationTraining.css'

// Time the singer gets to sing the notes back, in ms. Notes can be held as long as they like;
// listening ends early once every note has been sung (and the last one has ended), or on Done.
const listenTime = (noteCount) => 6000 + noteCount * 4000

// The app plays notes, then listens while the singer repeats them, then shows how close they were.
// The microphone ignores everything while the reference is playing, so it doesn't hear the speakers.
export function IntonationTraining({ range, onMeasureRange }) {
  const { status, error, reading, start, stop } = usePitch()
  const [levelId, setLevelId] = useState('easy')
  const [phase, setPhase] = useState('setup') // setup | playing | listening | results
  const [targets, setTargets] = useState([])
  const [sung, setSung] = useState([])
  const [points, setPoints] = useState([])
  const round = useRef({ id: 0, collector: null, startedAt: 0, sung: [], targets: [] })
  const level = levelById(levelId)

  const finish = (id) => {
    const r = round.current
    if (r.id !== id) return
    r.id += 1 // ignore any later readings or timers of this round
    const last = r.collector?.flush()
    if (last && r.sung.length < r.targets.length) setSung((r.sung = [...r.sung, last.pitch]))
    setPhase('results')
  }

  const playRound = async (notes) => {
    const id = ++round.current.id
    setTargets(notes)
    setSung([])
    setPoints([])
    setPhase('playing')
    await playNotes(notes)
    if (round.current.id !== id) return

    Object.assign(round.current, {
      collector: createNoteCollector(),
      startedAt: performance.now(),
      sung: [],
      targets: notes,
    })
    setPhase('listening')
    setTimeout(() => finish(id), listenTime(notes.length))
  }

  useEffect(() => {
    if (phase !== 'listening') return
    const r = round.current
    const now = performance.now()
    const t = now - r.startedAt
    if (reading) setPoints((p) => [...p, { t, pitch: reading.midi + reading.cents / 100 }])

    const note = r.collector.update(reading, now)
    if (!note) return
    r.sung = [...r.sung, note.pitch]
    setSung(r.sung)
    if (r.sung.length >= targets.length) finish(r.id)
  }, [reading, phase, targets.length])

  // Stop timers and playback-waits from touching state after leaving the screen.
  useEffect(
    () => () => {
      round.current.id += 1
    },
    [],
  )

  const begin = async () => {
    unlockAudio() // before any await, while the click still counts as a user gesture
    if (await start()) playRound(pickNotes(range, level))
  }

  const quit = () => {
    round.current.id += 1
    stop()
    setPhase('setup')
  }

  if (!range) {
    return (
      <section className="intonation">
        <p className="intonation__hint">Intonation training uses notes from your range. Measure it first.</p>
        <button type="button" className="app__button" onClick={onMeasureRange}>
          Measure my range
        </button>
      </section>
    )
  }

  if (phase === 'setup' || status === 'error') {
    return (
      <section className="intonation">
        <fieldset className="intonation__levels">
          <legend>Difficulty</legend>
          {LEVELS.map((l) => (
            <label key={l.id} className="intonation__level">
              <input
                type="radio"
                name="level"
                value={l.id}
                checked={l.id === levelId}
                onChange={() => setLevelId(l.id)}
              />
              <span className="intonation__level-name">{l.label}</span>
              <span className="intonation__level-detail">
                {l.notes} {l.notes === 1 ? 'note' : 'notes'}, ±{l.toleranceCents} cents
              </span>
            </label>
          ))}
        </fieldset>
        <p className="intonation__hint">
          Listen, then sing the notes back, holding each one for a moment. Use wired headphones or speakers: Bluetooth
          adds a delay.
        </p>
        {error && (
          <p className="intonation__error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="app__button" onClick={begin} disabled={status === 'starting'}>
          Start
        </button>
      </section>
    )
  }

  const durationMs = listenTime(targets.length)
  const results = targets.map((target, i) =>
    sung[i] === undefined ? null : scoreNote(target, sung[i], level.toleranceCents),
  )

  return (
    <section className="intonation">
      <p className="intonation__status" aria-live="polite">
        {phase === 'playing' && 'Listen…'}
        {phase === 'listening' &&
          `Sing it back${targets.length > 1 ? ` – note ${Math.min(sung.length + 1, targets.length)} of ${targets.length}` : ''}`}
        {phase === 'results' && `${results.filter((r) => r?.inTune).length} of ${targets.length} in tune`}
      </p>

      <PitchTrace targets={targets} toleranceCents={level.toleranceCents} points={points} durationMs={durationMs} />

      {phase === 'listening' && (
        <TargetMeter
          reading={reading}
          target={targets[Math.min(sung.length, targets.length - 1)]}
          toleranceCents={level.toleranceCents}
        />
      )}

      {phase === 'results' && (
        <ol className="intonation__results">
          {targets.map((target, i) => {
            const r = results[i]
            const verdict = !r ? 'missed' : r.inTune ? 'in' : 'out'
            return (
              <li key={i} className={`intonation__result intonation__result--${verdict}`}>
                <span className="intonation__result-target">{midiToLabel(target)}</span>
                <span>
                  {!r && 'Not sung'}
                  {r && `${r.cents > 0 ? '+' : ''}${r.cents} cents · ${r.inTune ? 'In tune' : r.cents < 0 ? 'Flat' : 'Sharp'}`}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      <div className="intonation__actions">
        {phase === 'results' && (
          <>
            <button type="button" className="app__button" onClick={() => playRound(pickNotes(range, level))}>
              Next
            </button>
            <button type="button" className="app__button app__button--secondary" onClick={() => playRound(targets)}>
              Try again
            </button>
          </>
        )}
        {phase === 'listening' && (
          <button type="button" className="app__button" onClick={() => finish(round.current.id)}>
            Done
          </button>
        )}
        <button type="button" className="app__button app__button--secondary" onClick={quit}>
          {phase === 'results' ? 'Change level' : 'Stop'}
        </button>
      </div>
    </section>
  )
}

// How far the voice is from the note to sing right now: a needle over the in-tune band.
const METER_SPAN_CENTS = 100

function TargetMeter({ reading, target, toleranceCents }) {
  const cents = reading ? Math.round((reading.midi + reading.cents / 100 - target) * 100) : null
  const verdict = cents === null ? 'silent' : Math.abs(cents) <= toleranceCents ? 'in' : 'out'
  const text =
    cents === null
      ? 'Sing…'
      : verdict === 'in'
        ? 'In tune'
        : `${cents > 0 ? '+' : ''}${cents} cents · ${cents < 0 ? 'too low' : 'too high'}`

  return (
    <div className={`meter meter--${verdict}`}>
      <p className="meter__text">{text}</p>
      <Scale cents={cents ?? undefined} band={toleranceCents} span={METER_SPAN_CENTS} />
    </div>
  )
}
