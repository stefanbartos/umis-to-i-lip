import MonitorIcon from 'lucide-react/icons/monitor'
import MoonIcon from 'lucide-react/icons/moon'
import SunIcon from 'lucide-react/icons/sun'
import { LANGUAGES, useMessages } from '../i18n/language'
import { midiToLabel, NOTATIONS } from '../pitch/notes'
import { THEMES } from './theme'
import './Settings.css'

const MIDDLE_C = 60

const THEME_ICONS = { system: MonitorIcon, light: SunIcon, dark: MoonIcon }

// Choices that are set once and kept in the browser.
export function Settings({
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  notation,
  onNotationChange,
}) {
  const { settings: t } = useMessages()
  return (
    <section className="settings">
      <fieldset className="settings__group">
        <legend className="settings__legend">{t.theme}</legend>
        <div className="settings__segments">
          {THEMES.map((id) => {
            const Icon = THEME_ICONS[id]
            return (
              <label key={id} className="settings__segment" title={t.themes[id]}>
                <input
                  type="radio"
                  name="theme"
                  value={id}
                  aria-label={t.themes[id]}
                  checked={theme === id}
                  onChange={() => onThemeChange(id)}
                />
                <Icon className="settings__segment-icon" />
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="settings__group">
        <legend className="settings__legend">{t.language}</legend>
        {Object.entries(LANGUAGES).map(([id, { name }]) => (
          <label key={id} className="card card--choice settings__option">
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
          <label key={id} className="card card--choice settings__option">
            <input
              type="radio"
              name="notation"
              value={id}
              checked={notation === id}
              onChange={() => onNotationChange(id)}
            />
            <span className="settings__option-text">
              <strong>{t.notations[id]}</strong>
              <span className="detail">{t.notationHint(midiToLabel(MIDDLE_C, id), example)}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  )
}
