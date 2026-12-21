import { useNoteNames } from '../settings/notation.js'
import './Tuner.css'

// Within this many cents of the note counts as in tune on this screen.
// The real tolerances per difficulty level come with intonation training.
export const IN_TUNE_CENTS = 10

function verdict(cents) {
  if (Math.abs(cents) <= IN_TUNE_CENTS) return { key: 'in-tune', label: 'In tune' }
  return cents < 0 ? { key: 'flat', label: 'Flat' } : { key: 'sharp', label: 'Sharp' }
}

// Shows the sung note and a needle from -50 (flat) to +50 cents (sharp).
export function Tuner({ reading }) {
  const { parts } = useNoteNames()
  if (!reading) {
    return (
      <div className="tuner tuner--silent">
        <p className="tuner__note">–</p>
        <p className="tuner__verdict">Sing a note</p>
        <Scale />
      </div>
    )
  }

  const { midi, cents, frequency } = reading
  const { name, mark } = parts(midi)
  const { key, label } = verdict(cents)
  const sign = cents > 0 ? '+' : ''

  return (
    <div className={`tuner tuner--${key}`}>
      <p className="tuner__note">
        {name}
        {mark && <sub>{mark}</sub>}
      </p>
      <p className="tuner__verdict">
        {label}{' '}
        <span className="tuner__cents">
          {sign}
          {cents} cents
        </span>
      </p>
      <Scale cents={cents} />
      <p className="tuner__frequency">{frequency.toFixed(1)} Hz</p>
    </div>
  )
}

// A needle on a scale from -span to +span cents, with the in-tune band around the centre.
// Needles further out than the span stop at the edge.
export function Scale({ cents, band = IN_TUNE_CENTS, span = 50 }) {
  return (
    <div className="tuner__scale" aria-hidden="true" style={{ '--band': band, '--span': span }}>
      <div className="tuner__band" />
      <div className="tuner__tick tuner__tick--center" />
      {cents !== undefined && <div className="tuner__needle" style={{ '--cents': cents }} />}
      <span className="tuner__label tuner__label--flat">♭</span>
      <span className="tuner__label tuner__label--sharp">♯</span>
    </div>
  )
}
