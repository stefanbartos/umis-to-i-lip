import { LANGUAGES, useMessages } from '../i18n/language.js'
import { midiToLabel, NOTATIONS } from '../pitch/notes.js'
import './Settings.css'

const MIDDLE_C = 60

// Choices that are set once and kept in the browser.
export function Settings({ language, onLanguageChange, notation, onNotationChange }) {
  const { settings: t } = useMessages()
  return (
    <section className="settings">
      <fieldset className="settings__group">
        <legend className="settings__legend">{t.language}</legend>
        {Object.entries(LANGUAGES).map(([id, { name }]) => (
          <label key={id} className="settings__option">
            <input
              type="radio"
              name="language"
              value={id}
              checked={language === id}
              onChange={() => onLanguageChange(id)}
            />
            <strong lang={id}>{name}</strong>
          </label>
        ))}
      </fieldset>
      <fieldset className="settings__group">
        <legend className="settings__legend">{t.noteNames}</legend>
        {Object.entries(NOTATIONS).map(([id, { example }]) => (
          <label key={id} className="settings__option">
            <input
              type="radio"
              name="notation"
              value={id}
              checked={notation === id}
              onChange={() => onNotationChange(id)}
            />
            <span className="settings__option-text">
              <strong>{t.notations[id]}</strong>
              <span className="settings__hint">
                {t.notationHint(midiToLabel(MIDDLE_C, id), example)}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  )
}
