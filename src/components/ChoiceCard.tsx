import type { ReactNode } from 'react'
import './ChoiceCard.css'

type Props<T extends string> = {
  name: string
  value: T
  checked: boolean
  onChange: (value: T) => void
  // The card alone shows what is picked, with its content stacked.
  hideRadio?: boolean
  children: ReactNode
}

// A card with a radio button inside: the whole card is the choice. Put cards with the same name
// in a <fieldset> with a <legend> that says what is being chosen.
export function ChoiceCard<T extends string>({
  name,
  value,
  checked,
  onChange,
  hideRadio = false,
  children,
}: Props<T>) {
  return (
    <label className={`card choice-card${hideRadio ? ' choice-card--no-radio' : ''}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      {children}
    </label>
  )
}
