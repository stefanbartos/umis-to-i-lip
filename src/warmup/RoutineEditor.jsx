import { useState } from 'react'
import { DIRECTIONS, EXERCISES, exerciseById } from './exercises.js'

// Build the warm-up from exercises: add, remove, reorder, and pick each one's direction.
export function RoutineEditor({ routine, onChange }) {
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
      <h2 className="routine__title">Your warm-up</h2>
      <ol className="routine__list">
        {routine.map((item, i) => {
          const exercise = exerciseById(item.exerciseId)
          return (
            <li key={i} className="routine__item">
              <span className="routine__name">{exercise.name}</span>
              <select
                aria-label={`Direction for ${exercise.name}`}
                value={item.direction}
                onChange={(e) => change(i, { direction: e.target.value })}
              >
                {DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
              <span className="routine__buttons">
                <button
                  type="button"
                  aria-label={`Move ${exercise.name} up`}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${exercise.name} down`}
                  disabled={i === routine.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${exercise.name}`}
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
          aria-label="Exercise to add"
          value={toAdd}
          onChange={(e) => setToAdd(e.target.value)}
        >
          {EXERCISES.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onChange([...routine, { exerciseId: toAdd, direction: 'up' }])}
        >
          Add exercise
        </button>
      </div>
    </div>
  )
}
