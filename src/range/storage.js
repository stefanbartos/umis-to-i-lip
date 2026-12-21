// The singer's range, kept in the browser (no backend yet).
// Stored as MIDI note numbers: { lowest, highest, measuredAt }.

const KEY = 'lip.range'

export function loadRange(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(KEY))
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

export function saveRange({ lowest, highest }, storage = globalThis.localStorage) {
  const value = { lowest, highest, measuredAt: new Date().toISOString() }
  storage.setItem(KEY, JSON.stringify(value))
  return value
}
