import { Scale } from '../components/Tuner.jsx'

// How far the voice is from the note to sing right now: a needle over the in-tune band.
const METER_SPAN_CENTS = 100

export function TargetMeter({ reading, target, toleranceCents }) {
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
