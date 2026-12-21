import { midiToLabel, NOTATIONS } from '../pitch/notes.js'
import './Settings.css'

const MIDDLE_C = 60

// Choices that are set once and kept in the browser.
export function Settings({ notation, onNotationChange }) {
  return (
    <section className="settings">
      <fieldset className="settings__group">
        <legend className="settings__legend">Note names</legend>
        {Object.entries(NOTATIONS).map(([id, { label, example }]) => (
          <label key={id} className="settings__option">
            <input
              type="radio"
              name="notation"
              value={id}
              checked={notation === id}
              onChange={() => onNotationChange(id)}
            />
            <span className="settings__option-text">
              <strong>{label}</strong>
              <span className="settings__hint">
                Middle C = {midiToLabel(MIDDLE_C, id)} · e.g. {example}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  )
}
