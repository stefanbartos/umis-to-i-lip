/**
 * Reads a view id from a URL hash such as "#tuner" or "#/tuner".
 * Returns null when the hash is empty or names none of `ids`.
 */
export function viewFromHash<Id extends string>(hash: string, ids: readonly Id[]): Id | null {
  const id = decodeURIComponent(hash.replace(/^#\/?/, '')).trim().toLowerCase()
  return ids.find((known) => known === id) ?? null
}
