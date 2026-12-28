import { Scale } from '../components/Tuner'
import { useMessages } from '../i18n/language'
import type { Reading } from '../pitch/detect'

interface Props {
  reading: Reading | null
  target: number
  toleranceCents: number
}

// How far the voice is from the note to sing right now: a needle over the in-tune band.
const METER_SPAN_CENTS = 100

export function TargetMeter({ reading, target, toleranceCents }: Props) {
  const { intonation: t, pitch } = useMessages()
  const cents = reading ? Math.round((reading.midi + reading.cents / 100 - target) * 100) : null
  const verdict = cents === null ? 'silent' : Math.abs(cents) <= toleranceCents ? 'in' : 'out'
  const text =
    cents === null
      ? t.sing
      : verdict === 'in'
        ? pitch.inTune
        : `${cents > 0 ? '+' : ''}${pitch.cents(cents)} · ${cents < 0 ? t.tooLow : t.tooHigh}`

  return (
    <div className={`meter meter--${verdict}`}>
      <p className="meter__text">{text}</p>
      <Scale cents={cents ?? undefined} band={toleranceCents} span={METER_SPAN_CENTS} />
    </div>
  )
}
