import { useMessages } from '../i18n/language'
import { useNoteNames } from '../settings/notation'

// A moment of singing: time in ms since listening started, and the exact MIDI pitch.
export interface TracePoint {
  t: number
  pitch: number
}

interface Props {
  targets: number[]
  toleranceCents: number
  points: TracePoint[]
  durationMs: number
  /** To scroll, show only the last durationMs before this time. Omit for a fixed 0..durationMs. */
  windowEndMs?: number
  padding?: number
  /** Faint lines at ±50 and ±100 cents around a single target, to read off the distance. */
  centsGrid?: boolean
}

const WIDTH = 600
const HEIGHT = 240
const LABEL_WIDTH = 44
// Semitones of space above the highest and below the lowest target.
const PADDING = 2.5

// The voice as a line running left to right, with soft bands for the target notes behind it.
// Inside a band = green, outside = orange.
export function PitchTrace({
  targets,
  toleranceCents,
  points,
  durationMs,
  windowEndMs,
  padding = PADDING,
  centsGrid,
}: Props) {
  const { intonation: text } = useMessages()
  const { label: noteLabel } = useNoteNames()
  const top = Math.max(...targets) + padding
  const bottom = Math.min(...targets) - padding
  const windowStart = windowEndMs === undefined ? 0 : Math.max(0, windowEndMs - durationMs)
  const y = (pitch: number) => ((top - pitch) / (top - bottom)) * HEIGHT
  const x = (t: number) =>
    LABEL_WIDTH + (Math.min(t - windowStart, durationMs) / durationMs) * (WIDTH - LABEL_WIDTH)
  const bandHalf = toleranceCents / 100
  const uniqueTargets = [...new Set(targets)]

  const inTune = (pitch: number) => targets.some((target) => Math.abs(pitch - target) <= bandHalf)
  const visible = points.filter((p) => p.t >= windowStart && p.pitch <= top && p.pitch >= bottom)
  const grid = centsGrid
    ? [-100, -50, 50, 100].filter(
        (c) => targets[0] + c / 100 < top && targets[0] + c / 100 > bottom,
      )
    : []

  return (
    <svg
      className="trace"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={text.traceLabel}
    >
      {grid.map((c) => (
        <g key={c}>
          <line
            className="trace__grid"
            x1={LABEL_WIDTH}
            x2={WIDTH}
            y1={y(targets[0] + c / 100)}
            y2={y(targets[0] + c / 100)}
          />
          <text
            className="trace__grid-label"
            x={WIDTH - 4}
            y={y(targets[0] + c / 100) - 4}
            textAnchor="end"
          >
            {c > 0 ? '+' : '−'}
            {Math.abs(c)} ¢
          </text>
        </g>
      ))}
      {uniqueTargets.map((target) => (
        <g key={target}>
          <rect
            className="trace__band"
            x={LABEL_WIDTH}
            y={y(target + bandHalf)}
            width={WIDTH - LABEL_WIDTH}
            height={Math.max(2, y(target - bandHalf) - y(target + bandHalf))}
            rx="3"
          />
          <line
            className="trace__target"
            x1={LABEL_WIDTH}
            x2={WIDTH}
            y1={y(target)}
            y2={y(target)}
          />
          <text
            className="trace__label"
            x={LABEL_WIDTH - 8}
            y={y(target)}
            dominantBaseline="middle"
            textAnchor="end"
          >
            {noteLabel(target)}
          </text>
        </g>
      ))}
      {visible.map((p, i) => (
        <circle
          key={i}
          className={
            inTune(p.pitch) ? 'trace__point trace__point--in' : 'trace__point trace__point--out'
          }
          cx={x(p.t)}
          cy={y(p.pitch)}
          r="2.5"
        />
      ))}
    </svg>
  )
}
