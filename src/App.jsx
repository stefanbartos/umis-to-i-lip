import { useEffect, useState } from 'react'
import {
  LanguageContext,
  LANGUAGES,
  loadLanguage,
  saveLanguage,
  useMessages,
} from './i18n/language.js'
import { Tuner } from './components/Tuner.jsx'
import { usePitch } from './pitch/usePitch.js'
import { IntonationTraining } from './intonation/IntonationTraining.jsx'
import { RangeMeasurement } from './range/RangeMeasurement.jsx'
import { WarmUp } from './warmup/WarmUp.jsx'
import { loadRange, saveRange } from './range/storage.js'
import { loadNotation, NotationContext, saveNotation } from './settings/notation.js'
import { Settings } from './settings/Settings.jsx'
import { GearIcon } from './icons/GearIcon.jsx'
import { Songs } from './songs/Songs.jsx'
import { useView } from './navigation/useView.js'

const VIEW_IDS = ['warmup', 'range', 'intonation', 'songs', 'tuner', 'settings']

export default function App() {
  const [range, setRange] = useState(loadRange)
  const [language, setLanguage] = useState(loadLanguage)
  const [notation, setNotation] = useState(loadNotation)
  // Range measurement comes first: everything else depends on it.
  const [view, setView] = useView(VIEW_IDS, range ? 'warmup' : 'range')

  const { messages } = LANGUAGES[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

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
            {VIEW_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className="app__nav-button"
                aria-current={view === id ? 'page' : undefined}
                onClick={() => setView(id)}
              >
                {id === 'settings' && <GearIcon className="app__nav-icon" />}
                {messages.nav[id]}
              </button>
            ))}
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
        <p className="app__error" role="alert">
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
