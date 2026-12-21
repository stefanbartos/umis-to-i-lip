import { useState } from 'react'
import { parseSong, transposeChord, usesGermanNotation } from './chords.js'
import { loadSongs, saveSongs } from './storage.js'
import './Songs.css'

const FORMAT_HELP = `Paste lyrics with chords. Either inline:
[Am]First line of the [F]song

or a line of chords above the lyrics:
Am           F
First line of the song

{Chorus} or "Chorus:" on its own line is a heading.
Czech/Slovak notation (H, B = B flat) works too.`

export function Songs() {
  const [songs, setSongs] = useState(loadSongs)
  const [openId, setOpenId] = useState(null)
  const [editing, setEditing] = useState(false)
  const song = songs.find((s) => s.id === openId)

  const update = (next) => setSongs(saveSongs(next))
  const patch = (id, changes) => update(songs.map((s) => (s.id === id ? { ...s, ...changes } : s)))

  const addSong = () => {
    const id = crypto.randomUUID()
    update([...songs, { id, title: 'New song', artist: '', body: '', transpose: 0 }])
    setOpenId(id)
    setEditing(true)
  }

  const deleteSong = () => {
    if (!confirm(`Delete “${song.title}”?`)) return
    update(songs.filter((s) => s.id !== song.id))
    setOpenId(null)
    setEditing(false)
  }

  if (!song) {
    return (
      <section className="songs">
        <ul className="songs__list">
          {songs.map((s) => (
            <li key={s.id}>
              <button type="button" className="songs__item" onClick={() => setOpenId(s.id)}>
                <span className="songs__item-title">{s.title}</span>
                {s.artist && <span className="songs__item-artist">{s.artist}</span>}
                {!s.body.trim() && <span className="songs__item-empty">no lyrics yet</span>}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="app__button app__button--secondary" onClick={addSong}>
          Add song
        </button>
      </section>
    )
  }

  return (
    <section className="songs songs--open">
      <div className="songs__bar">
        <button type="button" className="songs__link" onClick={() => (setOpenId(null), setEditing(false))}>
          ← All songs
        </button>
        <button type="button" className="songs__link" onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>

      {editing ? (
        <SongEditor song={song} onChange={(changes) => patch(song.id, changes)} onDelete={deleteSong} />
      ) : (
        <>
          <header className="songs__header">
            <h2>{song.title}</h2>
            {song.artist && <p className="songs__artist">{song.artist}</p>}
          </header>
          <Transpose value={song.transpose} onChange={(transpose) => patch(song.id, { transpose })} />
          {song.body.trim() ? (
            <SongSheet body={song.body} transpose={song.transpose} />
          ) : (
            <p className="songs__hint">
              No lyrics yet. Press <strong>Edit</strong> and paste the lyrics with chords.
            </p>
          )}
        </>
      )}
    </section>
  )
}

function Transpose({ value, onChange }) {
  const label = value > 0 ? `+${value}` : String(value)
  return (
    <div className="songs__transpose" role="group" aria-label="Transpose">
      <button type="button" className="songs__step" onClick={() => onChange(value - 1)} aria-label="Transpose down a semitone">
        −
      </button>
      <output className="songs__transpose-value" aria-live="polite">
        {value === 0 ? 'Original key' : `${label} semitone${Math.abs(value) === 1 ? '' : 's'}`}
      </output>
      <button type="button" className="songs__step" onClick={() => onChange(value + 1)} aria-label="Transpose up a semitone">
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
          <div key={i} className={line.segments.length ? 'songs__line' : 'songs__line songs__line--empty'}>
            {line.segments.map((seg, j) => (
              <span key={j} className="songs__segment">
                <span className="songs__chord">{seg.chord ? transposeChord(seg.chord, transpose, german) : ''}</span>
                <span className="songs__text">{seg.text || '\u00a0'}</span>
              </span>
            ))}
          </div>
        ),
      )}
    </div>
  )
}

function SongEditor({ song, onChange, onDelete }) {
  return (
    <div className="songs__editor">
      <label>
        Title
        <input value={song.title} onChange={(e) => onChange({ title: e.target.value })} />
      </label>
      <label>
        Artist
        <input value={song.artist} onChange={(e) => onChange({ artist: e.target.value })} />
      </label>
      <label>
        Lyrics and chords
        <textarea
          value={song.body}
          rows={20}
          spellCheck={false}
          placeholder={FORMAT_HELP}
          onChange={(e) => onChange({ body: e.target.value })}
        />
      </label>
      <p className="songs__hint">
        Songs stay in this browser only. Lyrics of well-known songs are copyrighted: keep them for your own practice.
      </p>
      <button type="button" className="songs__delete" onClick={onDelete}>
        Delete song
      </button>
    </div>
  )
}
