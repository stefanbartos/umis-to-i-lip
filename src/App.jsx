import { useState } from 'react'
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

const VIEWS = [
  { id: 'warmup', label: 'Warm-up' },
  { id: 'range', label: 'Range' },
  { id: 'intonation', label: 'Intonation' },
  { id: 'songs', label: 'Songs' },
  { id: 'tuner', label: 'Tuner' },
  { id: 'settings', label: 'Settings', icon: <GearIcon className="app__nav-icon" /> },
]
const VIEW_IDS = VIEWS.map((v) => v.id)

export default function App() {
  const [range, setRange] = useState(loadRange)
  const [notation, setNotation] = useState(loadNotation)
  // Range measurement comes first: everything else depends on it.
  const [view, setView] = useView(VIEW_IDS, range ? 'warmup' : 'range')

  return (
    <NotationContext value={notation}>
      <main className="app">
        <header>
          <h1>Líp</h1>
          <p className="app__tagline">Umíš to i líp.</p>
        </header>

        <nav className="app__nav" aria-label="Sections">
          {VIEWS.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              className="app__nav-button"
              aria-current={view === id ? 'page' : undefined}
              onClick={() => setView(id)}
            >
              {icon}
              {label}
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
          <Settings notation={notation} onNotationChange={(n) => setNotation(saveNotation(n))} />
        )}
      </main>
    </NotationContext>
  )
}

function TunerView() {
  const { status, error, reading, start, stop } = usePitch()
  const listening = status === 'listening'

  return (
    <>
      {listening ? (
        <Tuner reading={reading} />
      ) : (
        <p className="app__intro">Press Start, allow the microphone and sing a note.</p>
      )}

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
        {listening ? 'Stop' : 'Start'}
      </button>
    </>
  )
}
