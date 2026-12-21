import { useState } from 'react'
import { useMessages } from '../i18n/language.js'
import { DIRECTIONS, EXERCISES } from './exercises.js'

// Build the warm-up from exercises: add, remove, reorder, and pick each one's direction.
export function RoutineEditor({ routine, onChange }) {
  const { warmup: t } = useMessages()
  const [toAdd, setToAdd] = useState(EXERCISES[0].id)

  const change = (index, changes) =>
    onChange(routine.map((item, i) => (i === index ? { ...item, ...changes } : item)))
  const remove = (index) => onChange(routine.filter((_, i) => i !== index))
  const move = (index, by) => {
    const next = [...routine]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onChange(next)
  }

  return (
    <div className="routine">
      <h2 className="routine__title">{t.title}</h2>
      <ol className="routine__list">
        {routine.map((item, i) => {
          const name = t.exercises[item.exerciseId]
          return (
            <li key={i} className="routine__item">
              <span className="routine__name">{name}</span>
              <select
                aria-label={t.directionFor(name)}
                value={item.direction}
                onChange={(e) => change(i, { direction: e.target.value })}
              >
                {DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {t.directions[d.id]}
                  </option>
                ))}
              </select>
              <span className="routine__buttons">
                <button
                  type="button"
                  aria-label={t.moveUp(name)}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={t.moveDown(name)}
                  disabled={i === routine.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={t.remove(name)}
                  disabled={routine.length === 1}
                  onClick={() => remove(i)}
                >
                  ✕
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="routine__add">
        <select
          aria-label={t.exerciseToAdd}
          value={toAdd}
          onChange={(e) => setToAdd(e.target.value)}
        >
          {EXERCISES.map((e) => (
            <option key={e.id} value={e.id}>
              {t.exercises[e.id]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onChange([...routine, { exerciseId: toAdd, direction: 'up' }])}
        >
          {t.addExercise}
        </button>
      </div>
    </div>
  )
}
