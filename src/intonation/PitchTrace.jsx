import { midiToLabel } from '../pitch/notes.js'

const WIDTH = 600
const HEIGHT = 240
const LABEL_WIDTH = 44
// Semitones of space above the highest and below the lowest target.
const PADDING = 2.5

// The voice as a line running left to right, with soft bands for the target notes behind it.
// Inside a band = green, outside = orange.
// points: [{ t (ms since listening started), pitch (exact MIDI) }]
export function PitchTrace({ targets, toleranceCents, points, durationMs }) {
  const top = Math.max(...targets) + PADDING
  const bottom = Math.min(...targets) - PADDING
  const y = (pitch) => ((top - pitch) / (top - bottom)) * HEIGHT
  const x = (t) => LABEL_WIDTH + (Math.min(t, durationMs) / durationMs) * (WIDTH - LABEL_WIDTH)
  const bandHalf = toleranceCents / 100
  const uniqueTargets = [...new Set(targets)]

  const inTune = (pitch) => targets.some((target) => Math.abs(pitch - target) <= bandHalf)
  const visible = points.filter((p) => p.pitch <= top && p.pitch >= bottom)

  return (
    <svg
      className="trace"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Your voice over time, with the target notes as bands"
    >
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
          <line className="trace__target" x1={LABEL_WIDTH} x2={WIDTH} y1={y(target)} y2={y(target)} />
          <text className="trace__label" x={LABEL_WIDTH - 8} y={y(target)} dominantBaseline="middle" textAnchor="end">
            {midiToLabel(target)}
          </text>
        </g>
      ))}
      {visible.map((p, i) => (
        <circle
          key={i}
          className={inTune(p.pitch) ? 'trace__point trace__point--in' : 'trace__point trace__point--out'}
          cx={x(p.t)}
          cy={y(p.pitch)}
          r="2.5"
        />
      ))}
    </svg>
  )
}
