import { useEffect, useRef, useState } from 'react'
import { playNotes, unlockAudio } from '../audio/player'
import { useMessages } from '../i18n/language'
import { useNoteNames } from '../settings/notation'
import { usePitch } from '../pitch/usePitch'
import type { Range } from '../range/storage'
import { LEVELS, levelById, type LevelId } from './levels'
import { createNoteCollector, scoreNote } from './noteCollector'
import { pickNotes } from './pickNotes'
import { DronePractice } from './DronePractice'
import { PitchTrace, type TracePoint } from './PitchTrace'
import { TargetMeter } from './TargetMeter'
import './IntonationTraining.css'

type Phase = 'setup' | 'playing' | 'listening' | 'results' | 'drone'

interface Props {
  range: Range | null
  onMeasureRange: () => void
}

interface Round {
  id: number
  collector: ReturnType<typeof createNoteCollector> | null
  startedAt: number
  sung: number[]
  targets: number[]
  paused: boolean
}

// There is no time limit: the singer takes as long as they need to find the notes and presses Done.
// The last notes they sang are scored, so they can keep correcting themselves.
// While listening, the graph scrolls and shows this much of the past, in ms.
const WINDOW_MS = 10000

// The app plays notes, then listens while the singer repeats them, then shows how close they were.
// The microphone ignores everything while the reference is playing, so it doesn't hear the speakers.
export function IntonationTraining({ range, onMeasureRange }: Props) {
  const { common, intonation: text, pitch } = useMessages()
  const { label: noteLabel } = useNoteNames()
  const { status, error, reading, start, stop } = usePitch()
  const [levelId, setLevelId] = useState<LevelId>('easy')
  const [phase, setPhase] = useState<Phase>('setup')
  // Easy only: keep the note sounding while the singer sings along.
  const [droneWanted, setDroneWanted] = useState(false)
  const [targets, setTargets] = useState<number[]>([])
  const [sung, setSung] = useState<number[]>([])
  const [points, setPoints] = useState<TracePoint[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [replaying, setReplaying] = useState(false)
  const round = useRef<Round>({
    id: 0,
    collector: null,
    startedAt: 0,
    sung: [],
    targets: [],
    paused: false,
  })
  const level = levelById(levelId)
  const drone = droneWanted && level.notes === 1

  const finish = (id: number) => {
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

  const playRound = async (notes: number[]) => {
    const id = ++round.current.id
    setTargets(notes)
    setSung([])
    setPoints([])
    setElapsed(0)
    setPhase('playing')
    await playNotes(notes)
    if (round.current.id !== id) return

    Object.assign<Round, Partial<Round>>(round.current, {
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
    const held = r.collector?.flush() // a note held up to now still counts as an attempt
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

    const note = r.collector?.update(reading, now)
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
    if (!range) return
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
      <section className="screen">
        <p className="hint">{text.needsRange}</p>
        <button type="button" className="app__button" onClick={onMeasureRange}>
          {common.measureRange}
        </button>
      </section>
    )
  }

  if (phase === 'setup' || status === 'error') {
    return (
      <section className="screen">
        <fieldset className="intonation__levels">
          <legend>{text.difficulty}</legend>
          {LEVELS.map((l) => (
            <label key={l.id} className="card card--choice intonation__level">
              <input
                type="radio"
                name="level"
                value={l.id}
                checked={l.id === levelId}
                onChange={() => setLevelId(l.id)}
              />
              <span className="intonation__level-name">{text.levels[l.id]}</span>
              <span className="detail">{text.levelDetail(l.notes, l.toleranceCents)}</span>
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
            {text.keepPlaying}
          </label>
        )}
        <p className="hint">{drone ? text.droneHint : text.hint}</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          className="app__button"
          onClick={begin}
          disabled={status === 'starting'}
        >
          {common.start}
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
    <section className="screen">
      <p className="intonation__status" aria-live="polite">
        {phase === 'playing' && text.listen}
        {phase === 'listening' && (replaying ? text.listen : text.singBack)}
        {phase === 'results' && text.score(results.filter((r) => r?.inTune).length, targets.length)}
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
        <ol className="list">
          {targets.map((target, i) => {
            const r = results[i]
            const verdict = !r ? 'missed' : r.inTune ? 'in' : 'out'
            return (
              <li key={i} className={`intonation__result intonation__result--${verdict}`}>
                <span className="intonation__result-target">{noteLabel(target)}</span>
                <span>
                  {!r && text.notSung}
                  {r &&
                    `${r.cents > 0 ? '+' : ''}${pitch.cents(r.cents)} · ${r.inTune ? pitch.inTune : r.cents < 0 ? pitch.flat : pitch.sharp}`}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      <div className="actions">
        {phase === 'results' && (
          <>
            <button
              type="button"
              className="app__button"
              onClick={() => playRound(pickNotes(range, level))}
            >
              {text.next}
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={() => playRound(targets)}
            >
              {text.tryAgain}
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
              {text.done}
            </button>
            <button
              type="button"
              className="app__button app__button--secondary"
              onClick={replay}
              disabled={replaying}
            >
              {text.playAgain}
            </button>
          </>
        )}
        <button type="button" className="app__button app__button--secondary" onClick={quit}>
          {phase === 'results' ? text.changeLevel : common.stop}
        </button>
      </div>
    </section>
  )
}
