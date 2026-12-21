import { Tuner } from './components/Tuner.jsx'
import { usePitch } from './pitch/usePitch.js'

export default function App() {
  const { status, error, reading, start, stop } = usePitch()
  const listening = status === 'listening'

  return (
    <main className="app">
      <header>
        <h1>Líp</h1>
        <p className="app__tagline">Umíš to i líp.</p>
      </header>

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
    </main>
  )
}
