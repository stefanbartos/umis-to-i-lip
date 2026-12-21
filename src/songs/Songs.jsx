import { useState } from 'react'
import { parseSong, transposeChord, usesGermanNotation } from './chords.js'
import { loadTranspositions, saveTranspositions, SONGS } from './storage.js'
import './Songs.css'

export function Songs() {
  const [transpositions, setTranspositions] = useState(loadTranspositions)
  const [openId, setOpenId] = useState(null)
  const song = SONGS.find((s) => s.id === openId)
  const transpose = transpositions[openId] ?? 0

  const setTranspose = (steps) =>
    setTranspositions(saveTranspositions({ ...transpositions, [openId]: steps }))

  if (!song) {
    return (
      <section className="songs">
        <ul className="songs__list">
          {SONGS.map((s) => (
            <li key={s.id}>
              <button type="button" className="songs__item" onClick={() => setOpenId(s.id)}>
                <span className="songs__item-title">{s.title}</span>
                {s.artist && <span className="songs__item-artist">{s.artist}</span>}
                {!s.body.trim() && <span className="songs__item-empty">no lyrics yet</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section className="songs songs--open">
      <div className="songs__bar">
        <button type="button" className="songs__link" onClick={() => setOpenId(null)}>
          ← All songs
        </button>
      </div>

      <header className="songs__header">
        <h2>{song.title}</h2>
        {song.artist && <p className="songs__artist">{song.artist}</p>}
      </header>
      {song.body.trim() ? (
        <>
          <Transpose value={transpose} onChange={setTranspose} />
          <SongSheet body={song.body} transpose={transpose} />
        </>
      ) : (
        <p className="songs__hint">No lyrics yet.</p>
      )}
    </section>
  )
}

function Transpose({ value, onChange }) {
  const label = value > 0 ? `+${value}` : String(value)
  return (
    <div className="songs__transpose" role="group" aria-label="Transpose">
      <button
        type="button"
        className="songs__step"
        onClick={() => onChange(value - 1)}
        aria-label="Transpose down a semitone"
      >
        −
      </button>
      <output className="songs__transpose-value" aria-live="polite">
        {value === 0 ? 'Original key' : `${label} semitone${Math.abs(value) === 1 ? '' : 's'}`}
      </output>
      <button
        type="button"
        className="songs__step"
        onClick={() => onChange(value + 1)}
        aria-label="Transpose up a semitone"
      >
        +
      </button>
      {value !== 0 && (
        <button type="button" className="songs__link" onClick={() => onChange(0)}>
          Reset
        </button>
      )}
    </div>
  )
}

function SongSheet({ body, transpose }) {
  const german = usesGermanNotation(body)
  return (
    <div className="songs__sheet">
      {parseSong(body).map((line, i) =>
        line.type === 'heading' ? (
          <h3 key={i} className="songs__heading">
            {line.text}
          </h3>
        ) : (
          <div
            key={i}
            className={line.segments.length ? 'songs__line' : 'songs__line songs__line--empty'}
          >
            {line.segments.map((seg, j) => (
              <span key={j} className="songs__segment">
                <span className="songs__chord">
                  {seg.chord ? transposeChord(seg.chord, transpose, german) : ''}
                </span>
                <span className="songs__text">{seg.text || '\u00a0'}</span>
              </span>
            ))}
          </div>
        ),
      )}
    </div>
  )
}
