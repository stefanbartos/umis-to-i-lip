import { useState } from 'react'
import { Tuner } from './components/Tuner.jsx'
import { usePitch } from './pitch/usePitch.js'
import { IntonationTraining } from './intonation/IntonationTraining.jsx'
import { RangeMeasurement } from './range/RangeMeasurement.jsx'
import { loadRange, saveRange } from './range/storage.js'
import { loadNotation, NotationContext, saveNotation } from './settings/notation.js'
import { Settings } from './settings/Settings.jsx'

const VIEWS = [
  { id: 'range', label: 'Range' },
  { id: 'intonation', label: 'Intonation' },
  { id: 'tuner', label: 'Tuner' },
  { id: 'settings', label: 'Settings', icon: <GearIcon /> },
]

export default function App() {
  const [range, setRange] = useState(loadRange)
  const [notation, setNotation] = useState(loadNotation)
  // Range measurement comes first: everything else depends on it.
  const [view, setView] = useState(() => (range ? 'intonation' : 'range'))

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

        {view === 'range' && <RangeMeasurement saved={range} onSave={(r) => setRange(saveRange(r))} />}
        {view === 'intonation' && <IntonationTraining range={range} onMeasureRange={() => setView('range')} />}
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

function GearIcon() {
  return (
    <svg
      className="app__nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}
