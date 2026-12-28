import { useState } from 'react'
import ArrowDownIcon from 'lucide-react/icons/arrow-down'
import ArrowUpIcon from 'lucide-react/icons/arrow-up'
import RemoveIcon from 'lucide-react/icons/x'
import { Button } from '../components/Button'
import { useMessages } from '../i18n/language'
import { directionById, DIRECTIONS, exerciseById, EXERCISES } from './exercises'
import type { Routine, RoutineItem } from './routine'

interface Props {
  routine: Routine
  onChange: (routine: Routine) => void
}

// Build the warm-up from exercises: add, remove, reorder, and pick each one's direction.
export function RoutineEditor({ routine, onChange }: Props) {
  const { warmup: t } = useMessages()
  const [toAdd, setToAdd] = useState(EXERCISES[0].id)

  const change = (index: number, changes: Partial<RoutineItem>) =>
    onChange(routine.map((item, i) => (i === index ? { ...item, ...changes } : item)))
  const remove = (index: number) => onChange(routine.filter((_, i) => i !== index))
  const move = (index: number, by: number) => {
    const next = [...routine]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onChange(next)
  }

  return (
    <div className="routine">
      <h2 className="routine__title">{t.title}</h2>
      <ol className="list">
        {routine.map((item, i) => {
          const name = t.exercises[item.exerciseId]
          return (
            <li key={i} className="card routine__item">
              <span className="routine__name">{name}</span>
              <select
                aria-label={t.directionFor(name)}
                value={item.direction}
                onChange={(e) => change(i, { direction: directionById(e.target.value).id })}
              >
                {DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {t.directions[d.id]}
                  </option>
                ))}
              </select>
              <span className="routine__buttons">
                <Button
                  variant="outline"
                  aria-label={t.moveUp(name)}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUpIcon className="icon" />
                </Button>
                <Button
                  variant="outline"
                  aria-label={t.moveDown(name)}
                  disabled={i === routine.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDownIcon className="icon" />
                </Button>
                <Button
                  variant="outline"
                  aria-label={t.remove(name)}
                  disabled={routine.length === 1}
                  onClick={() => remove(i)}
                >
                  <RemoveIcon className="icon" />
                </Button>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="routine__add">
        <select
          aria-label={t.exerciseToAdd}
          value={toAdd}
          onChange={(e) => setToAdd(exerciseById(e.target.value)?.id ?? toAdd)}
        >
          {EXERCISES.map((e) => (
            <option key={e.id} value={e.id}>
              {t.exercises[e.id]}
            </option>
          ))}
        </select>
        <Button
          variant="outline"
          onClick={() => onChange([...routine, { exerciseId: toAdd, direction: 'up' }])}
        >
          {t.addExercise}
        </Button>
      </div>
    </div>
  )
}
