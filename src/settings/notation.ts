// The singer's chosen note notation, kept in the browser and shared through React context.
import { createContext, useContext } from 'react'
import { DEFAULT_NOTATION, midiToLabel, NOTATIONS, noteParts, type Notation } from '../pitch/notes'

const KEY = 'lip.notation'

const isNotation = (value: string | null): value is Notation =>
  value !== null && Object.hasOwn(NOTATIONS, value)

export function loadNotation(
  storage: Pick<Storage, 'getItem'> = globalThis.localStorage,
): Notation {
  try {
    const value = storage.getItem(KEY)
    if (isNotation(value)) return value
  } catch {
    // Storage unavailable: fall back to the default.
  }
  return DEFAULT_NOTATION
}

export function saveNotation(
  notation: Notation,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): Notation {
  if (!isNotation(notation)) throw new Error(`Unknown notation: ${notation}`)
  storage.setItem(KEY, notation)
  return notation
}

export const NotationContext = createContext<Notation>(DEFAULT_NOTATION)

// Note-name helpers bound to the notation the singer picked.
export function useNoteNames() {
  const notation = useContext(NotationContext)
  return {
    notation,
    label: (midi: number) => midiToLabel(midi, notation),
    parts: (midi: number) => noteParts(midi, notation),
  }
}
