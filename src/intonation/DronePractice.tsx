import { useEffect, useState } from 'react'
import { startDrone, stopDrone } from '../audio/player'
import { useMessages } from '../i18n/language'
import type { Reading } from '../pitch/detect'
import type { Range } from '../range/storage'
import { useNoteNames } from '../settings/notation'
import type { Level } from './levels'
import { pickNotes } from './pickNotes'
import { PitchTrace, type TracePoint } from './PitchTrace'
import { TargetMeter } from './TargetMeter'

interface Props {
  range: Range
  level: Level
  reading: Reading | null
  onStop: () => void
}

// How much of the past the scrolling graph shows, in ms.
const WINDOW_MS = 10000
// Semitones shown above and below the note: enough for the ±100 cent grid lines.
const GRAPH_PADDING = 1.5

// One note that keeps sounding while the singer sings along, for as long as they like.
// The graph scrolls and shows how far the voice is from the note.
// Needs headphones: with speakers, the microphone hears the note itself.
export function DronePractice({ range, level, reading, onStop }: Props) {
  const { common, intonation: text } = useMessages()
  const { label: noteLabel } = useNoteNames()
  const [target, setTarget] = useState(() => pickNotes(range, level)[0])
  const [startedAt, setStartedAt] = useState(() => performance.now())
  const [now, setNow] = useState(0)
  const [points, setPoints] = useState<TracePoint[]>([])

  // Play the note until a new one is picked or the screen is left.
  useEffect(() => {
    startDrone(target)
    return stopDrone
  }, [target])

  // Keep the graph moving even while the singer is silent.
  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now() - startedAt), 100)
    return () => clearInterval(timer)
  }, [startedAt])

  useEffect(() => {
    if (!reading) return
    const t = performance.now() - startedAt
    // Readings arrive from the microphone (an external stream), so collecting them here is intended.
    // oxlint-disable-next-line react/set-state-in-effect
    setPoints((p) => [
      ...p.filter((q) => q.t > t - WINDOW_MS),
      { t, pitch: reading.midi + reading.cents / 100 },
    ])
  }, [reading, startedAt])

  const nextNote = () => {
    let next = target
    while (next === target) {
      next = pickNotes(range, level)[0]
      if (range.highest === range.lowest) break
    }
    setTarget(next)
    setPoints([])
    setStartedAt(performance.now())
    setNow(0)
  }

  return (
    <section className="screen">
      <p className="intonation__status">{text.singAlong(noteLabel(target))}</p>

      <PitchTrace
        targets={[target]}
        toleranceCents={level.toleranceCents}
        points={points}
        durationMs={WINDOW_MS}
        windowEndMs={Math.max(now, WINDOW_MS)}
        padding={GRAPH_PADDING}
        centsGrid
      />

      <TargetMeter reading={reading} target={target} toleranceCents={level.toleranceCents} />

      <div className="actions">
        <button type="button" className="app__button" onClick={nextNote}>
          {text.nextNote}
        </button>
        <button type="button" className="app__button app__button--secondary" onClick={onStop}>
          {common.stop}
        </button>
      </div>
    </section>
  )
}
