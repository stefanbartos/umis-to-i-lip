import { useState } from 'react'
import ChevronLeftIcon from 'lucide-react/icons/chevron-left'
import MinusIcon from 'lucide-react/icons/minus'
import PlusIcon from 'lucide-react/icons/plus'
import { useMessages } from '../i18n/language'
import { parseSong, transposeChord, usesGermanNotation } from './chords'
import { loadTranspositions, saveTranspositions, SONGS } from './storage'
import './Songs.css'

export function Songs() {
  const { songs: t } = useMessages()
  const [transpositions, setTranspositions] = useState(loadTranspositions)
  const [openId, setOpenId] = useState<string | null>(null)
  const song = SONGS.find((s) => s.id === openId)

  if (!song) {
    return (
      <section className="screen songs">
        <ul className="list">
          {SONGS.map((s) => (
            <li key={s.id}>
              <button type="button" className="card songs__item" onClick={() => setOpenId(s.id)}>
                <span className="songs__item-title">{s.title}</span>
                {s.artist && <span className="songs__artist">{s.artist}</span>}
                {!s.body.trim() && <span className="songs__item-empty">{t.noLyricsYet}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const transpose = transpositions[song.id] ?? 0
  const setTranspose = (steps: number) =>
    setTranspositions(saveTranspositions({ ...transpositions, [song.id]: steps }))

  return (
    <section className="screen songs songs--open">
      <div className="songs__bar">
        <button type="button" className="songs__link" onClick={() => setOpenId(null)}>
          <ChevronLeftIcon className="icon" />
          {t.allSongs}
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
        <p className="hint">{t.noLyricsYet}</p>
      )}
    </section>
  )
}

interface TransposeProps {
  /** Semitones from the original key. */
  value: number
  onChange: (value: number) => void
}

function Transpose({ value, onChange }: TransposeProps) {
  const { songs: t } = useMessages()
  return (
    <div className="songs__transpose" role="group" aria-label={t.transpose}>
      <button
        type="button"
        className="songs__step"
        onClick={() => onChange(value - 1)}
        aria-label={t.transposeDown}
      >
        <MinusIcon className="icon" />
      </button>
      <output className="songs__transpose-value" aria-live="polite">
        {value === 0 ? t.originalKey : t.transposedBy(value)}
      </output>
      <button
        type="button"
        className="songs__step"
        onClick={() => onChange(value + 1)}
        aria-label={t.transposeUp}
      >
        <PlusIcon className="icon" />
      </button>
      {value !== 0 && (
        <button type="button" className="songs__link" onClick={() => onChange(0)}>
          {t.reset}
        </button>
      )}
    </div>
  )
}

function SongSheet({ body, transpose }: { body: string; transpose: number }) {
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
