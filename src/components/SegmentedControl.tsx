import type { ComponentType } from 'react'
import './SegmentedControl.css'

type Option<T extends string> = {
  value: T
  // Not on screen: shown as a tooltip and read by screen readers.
  label: string
  Icon: ComponentType<{ className?: string }>
}

type Props<T extends string> = {
  name: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

// One choice out of a few, as a row of icon buttons. They are radio buttons underneath, so the
// arrow keys work. Put it in a <fieldset> with a <legend> that says what is being chosen.
export function SegmentedControl<T extends string>({ name, options, value, onChange }: Props<T>) {
  return (
    <div className="segmented">
      {options.map(({ value: id, label, Icon }) => (
        <label key={id} className="segmented__option" title={label}>
          <input
            type="radio"
            name={name}
            value={id}
            aria-label={label}
            checked={value === id}
            onChange={() => onChange(id)}
          />
          <Icon className="segmented__icon" />
        </label>
      ))}
    </div>
  )
}
