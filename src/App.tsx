import { useEffect, useState } from 'react'
import FlameIcon from 'lucide-react/icons/flame'
import GaugeIcon from 'lucide-react/icons/gauge'
import MoveVerticalIcon from 'lucide-react/icons/move-vertical'
import MusicIcon from 'lucide-react/icons/music'
import SettingsIcon from 'lucide-react/icons/settings'
import TargetIcon from 'lucide-react/icons/target'
import {
  LanguageContext,
  LANGUAGES,
  loadLanguage,
  saveLanguage,
  useMessages,
} from './i18n/language'
import { Tuner } from './components/Tuner'
import { usePitch } from './pitch/usePitch'
import { IntonationTraining } from './intonation/IntonationTraining'
import { RangeMeasurement } from './range/RangeMeasurement'
import { WarmUp } from './warmup/WarmUp'
import { loadRange, saveRange } from './range/storage'
import { loadNotation, NotationContext, saveNotation } from './settings/notation'
import { applyTheme, loadTheme, saveTheme } from './settings/theme'
import { Settings } from './settings/Settings'
import { Songs } from './songs/Songs'
import { useView } from './navigation/useView'

const VIEW_IDS = ['warmup', 'range', 'intonation', 'songs', 'tuner', 'settings'] as const

const VIEW_ICONS = {
  warmup: FlameIcon,
  range: MoveVerticalIcon,
  intonation: TargetIcon,
  songs: MusicIcon,
  tuner: GaugeIcon,
  settings: SettingsIcon,
} satisfies Record<(typeof VIEW_IDS)[number], typeof SettingsIcon>

export default function App() {
  const [range, setRange] = useState(loadRange)
  const [language, setLanguage] = useState(loadLanguage)
  const [notation, setNotation] = useState(loadNotation)
  const [theme, setTheme] = useState(loadTheme)
  // Range measurement comes first: everything else depends on it.
  const [view, setView] = useView(VIEW_IDS, range ? 'warmup' : 'range')

  const { messages } = LANGUAGES[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => applyTheme(theme), [theme])

  return (
    <LanguageContext value={language}>
      <NotationContext value={notation}>
        <main className="app">
          <header>
            <h1>Líp</h1>
            <p className="app__tagline" lang="cs">
              Umíš to i líp.
            </p>
          </header>

          <nav className="app__nav" aria-label={messages.nav.label}>
            {VIEW_IDS.map((id) => {
              const Icon = VIEW_ICONS[id]
              return (
                <button
                  key={id}
                  type="button"
                  className="app__nav-button"
                  aria-current={view === id ? 'page' : undefined}
                  onClick={() => setView(id)}
                >
                  <Icon className="app__nav-icon" />
                  {messages.nav[id]}
                </button>
              )
            })}
          </nav>

          {view === 'warmup' && <WarmUp range={range} onMeasureRange={() => setView('range')} />}
          {view === 'range' && (
            <RangeMeasurement saved={range} onSave={(r) => setRange(saveRange(r))} />
          )}
          {view === 'intonation' && (
            <IntonationTraining range={range} onMeasureRange={() => setView('range')} />
          )}
          {view === 'songs' && <Songs />}
          {view === 'tuner' && <TunerView />}
          {view === 'settings' && (
            <Settings
              language={language}
              onLanguageChange={(l) => setLanguage(saveLanguage(l))}
              theme={theme}
              onThemeChange={(th) => setTheme(saveTheme(th))}
              notation={notation}
              onNotationChange={(n) => setNotation(saveNotation(n))}
            />
          )}
        </main>
      </NotationContext>
    </LanguageContext>
  )
}

function TunerView() {
  const { common, tuner } = useMessages()
  const { status, error, reading, start, stop } = usePitch()
  const listening = status === 'listening'

  return (
    <>
      {listening ? <Tuner reading={reading} /> : <p className="app__intro">{tuner.intro}</p>}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className="app__button"
        onClick={listening ? stop : start}
        disabled={status === 'starting'}
      >
        {listening ? common.stop : common.start}
      </button>
    </>
  )
}
