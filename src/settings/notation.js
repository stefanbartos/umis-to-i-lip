// The singer's chosen note notation, kept in the browser and shared through React context.
import { createContext, useContext } from 'react'
import { DEFAULT_NOTATION, midiToLabel, NOTATIONS, noteParts } from '../pitch/notes.js'

const KEY = 'lip.notation'

export function loadNotation(storage = globalThis.localStorage) {
  try {
    const value = storage.getItem(KEY)
    if (Object.hasOwn(NOTATIONS, value)) return value
  } catch {
    // Storage unavailable: fall back to the default.
  }
  return DEFAULT_NOTATION
}

export function saveNotation(notation, storage = globalThis.localStorage) {
  if (!Object.hasOwn(NOTATIONS, notation)) throw new Error(`Unknown notation: ${notation}`)
  storage.setItem(KEY, notation)
  return notation
}

export const NotationContext = createContext(DEFAULT_NOTATION)

// Note-name helpers bound to the notation the singer picked.
export function useNoteNames() {
  const notation = useContext(NotationContext)
  return {
    notation,
    label: (midi) => midiToLabel(midi, notation),
    parts: (midi) => noteParts(midi, notation),
  }
}
