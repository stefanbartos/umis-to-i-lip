import { useEffect, useRef, useState } from 'react'
import { playNotes, unlockAudio } from '../audio/player.js'
import { useNoteNames } from '../settings/notation.js'
import { usePitch } from '../pitch/usePitch.js'
import { LEVELS, levelById } from './levels.js'
import { createNoteCollector, scoreNote } from './noteCollector.js'
import { pickNotes } from './pickNotes.js'
import { DronePractice } from './DronePractice.jsx'
import { PitchTrace } from './PitchTrace.jsx'
import { TargetMeter } from './TargetMeter.jsx'
import './IntonationTraining.css'

// There is no time limit: the singer takes as long as they need to find the notes and presses Done.
// The last notes they sang are scored, so they can keep correcting themselves.
// While listening, the graph scrolls and shows this much of the past, in ms.
const WINDOW_MS = 10000

// The app plays notes, then listens while the singer repeats them, then shows how close they were.
// The microphone ignores everything while the reference is playing, so it doesn't hear the speakers.
export function IntonationTraining({ range, onMeasureRange }) {
  const { label: noteLabel } = useNoteNames()
  const { status, error, reading, start, stop } = usePitch()
  const [levelId, setLevelId] = useState('easy')
  const [phase, setPhase] = useState('setup') // setup | playing | listening | results | drone
  // Easy only: keep the note sounding while the singer sings along.
  const [droneWanted, setDroneWanted] = useState(false)
  const [targets, setTargets] = useState([])
  const [sung, setSung] = useState([])
  const [points, setPoints] = useState([])
  const [elapsed, setElapsed] = useState(0)
  const [replaying, setReplaying] = useState(false)
  const round = useRef({
    id: 0,
    collector: null,
    startedAt: 0,
    sung: [],
    targets: [],
    paused: false,
  })
  const level = levelById(levelId)
  const drone = droneWanted && level.notes === 1

  const finish = (id) => {
    const r = round.current
    if (r.id !== id) return
    r.id += 1 // ignore any later readings or timers of this round
    const last = r.collector?.flush()
    if (last) r.sung = [...r.sung, last.pitch]
    // Score the last attempt: the last notes sung, one per target.
    setSung(r.sung.slice(-r.targets.length))
    setElapsed(performance.now() - r.startedAt)
    setPhase('results')
  }

  const playRound = async (notes) => {
    const id = ++round.current.id
    setTargets(notes)
    setSung([])
    setPoints([])
    setElapsed(0)
    setPhase('playing')
    await playNotes(notes)
    if (round.current.id !== id) return

    Object.assign(round.current, {
      collector: createNoteCollector(),
      startedAt: performance.now(),
      sung: [],
      targets: notes,
      paused: false,
    })
    setPhase('listening')
  }

  // Plays the notes again mid-attempt. The microphone ignores the playback, as before.
  const replay = async () => {
    const r = round.current
    const id = r.id
    r.paused = true
    const held = r.collector.flush() // a note held up to now still counts as an attempt
    if (held) setSung((r.sung = [...r.sung, held.pitch]))
    setReplaying(true)
    await playNotes(r.targets)
    if (r.id !== id) return
    r.paused = false
    setReplaying(false)
  }

  // Keep the graph scrolling even while the singer is silent.
  useEffect(() => {
    if (phase !== 'listening') return
    const timer = setInterval(() => setElapsed(performance.now() - round.current.startedAt), 100)
    return () => clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'listening' || round.current.paused) return
    const r = round.current
    const now = performance.now()
    const t = now - r.startedAt
    if (reading) setPoints((p) => [...p, { t, pitch: reading.midi + reading.cents / 100 }])

    const note = r.collector.update(reading, now)
    if (!note) return
    r.sung = [...r.sung, note.pitch]
    setSung(r.sung)
  }, [reading, phase])

  // Stop timers and playback-waits from touching state after leaving the screen.
  useEffect(
    () => () => {
      round.current.id += 1
    },
    [],
  )

  const begin = async () => {
    unlockAudio() // before any await, while the click still counts as a user gesture
    if (!(await start())) return
    if (drone) setPhase('drone')
    else playRound(pickNotes(range, level))
  }

  const quit = () => {
    round.current.id += 1
    stop()
    setReplaying(false)
    setPhase('setup')
  }

  if (!range) {
    return (
      <section className="intonation">
        <p className="intonation__hint">
          Intonation training uses notes from your range. Measure it first.
        </p>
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
        {level.notes === 1 && (
          <label className="intonation__drone-toggle">
            <input
              type="checkbox"
              checked={droneWanted}
              onChange={(e) => setDroneWanted(e.target.checked)}
            />
            Keep the note playing while I sing
          </label>
        )}
        <p className="intonation__hint">
          {drone
            ? 'The note keeps sounding until you stop it. Use wired headphones: with speakers, the microphone hears the note instead of you.'
            : 'Listen, then sing the notes back, holding each one for a moment. Use wired headphones or speakers: Bluetooth adds a delay.'}
        </p>
        {error && (
          <p className="intonation__error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          className="app__button"
          onClick={begin}
          disabled={status === 'starting'}
        >
          Start
        </button>
      </section>
    )
  }

  if (phase === 'drone') {
    return <DronePractice range={range} level={level} reading={reading} onStop={quit} />
  }

  const results = targets.map((target, i) =>
    sung[i] === undefined ? null : scoreNote(target, sung[i], level.toleranceCents),
  )

  return (
    <section className="intonation">
      <p className="intonation__status" aria-live="polite">
        {phase === 'playing' && 'Listen…'}
        {phase === 'listening' &&
          (replaying ? 'Listen…' : 'Sing it back – take your time, then press Done')}
        {phase === 'results' &&
          `${results.filter((r) => r?.inTune).length} of ${targets.length} in tune`}
      </p>

      {phase === 'listening' ? (
        <PitchTrace
          targets={targets}
          toleranceCents={level.toleranceCents}
          points={points}
          durationMs={WINDOW_MS}
          windowEndMs={Math.max(elapsed, WINDOW_MS)}
        />
      ) : (
        <PitchTrace
          targets={targets}
          toleranceCents={level.toleranceCents}
          points={points}
          durationMs={Math.max(elapsed, 1000)}
        />
      )}

      {phase === 'listening' && (
        <TargetMeter
          reading={reading}
          target={targets[sung.length % targets.length]}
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
                <span className="intonation__result-target">{noteLabel(target)}</span>
                <span>
                  {!r && 'Not sung'}
                  {r &&
                    `${r.cents > 0 ? '+' : ''}${r.cents} cents · ${r.inTune ? 'In tune' : r.cents < 0 ? 'Flat' : 'Sharp'}`}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      <div className="intonation__actions">
        {phase === 'results' && (
          <>
            <button
              type="button"
              className="app__button"
              onClick={() => playRound(pickNotes(range, level))}
            >
              Next
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={() => playRound(targets)}
            >
              Try again
            </button>
          </>
        )}
        {phase === 'listening' && (
          <>
            <button
              type="button"
              className="app__button"
              onClick={() => finish(round.current.id)}
              disabled={replaying}
            >
              Done
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={replay}
              disabled={replaying}
            >
              Play again
            </button>
          </>
        )}
        <button type="button" className="app__button app__button--secondary" onClick={quit}>
          {phase === 'results' ? 'Change level' : 'Stop'}
        </button>
      </div>
    </section>
  )
}
