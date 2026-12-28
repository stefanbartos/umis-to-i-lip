// The singer's range, kept in the browser (no backend yet).

// The lowest and highest note, as MIDI note numbers.
export interface Range {
  lowest: number
  highest: number
}

export interface SavedRange extends Range {
  /** ISO date and time. */
  measuredAt: string
}

const KEY = 'lip.range'

export function loadRange(
  storage: Pick<Storage, 'getItem'> = globalThis.localStorage,
): SavedRange | null {
  try {
    const value = JSON.parse(storage.getItem(KEY) ?? 'null')
    if (
      Number.isInteger(value?.lowest) &&
      Number.isInteger(value?.highest) &&
      value.lowest <= value.highest
    ) {
      return value
    }
  } catch {
    // Missing or broken data: treat as not measured.
  }
  return null
}

export function saveRange(
  { lowest, highest }: Range,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): SavedRange {
  const value = { lowest, highest, measuredAt: new Date().toISOString() }
  storage.setItem(KEY, JSON.stringify(value))
  return value
}
