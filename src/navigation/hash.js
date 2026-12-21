/**
 * Reads a view id from a URL hash such as "#tuner" or "#/tuner".
 * Returns null when the hash is empty or names none of `ids`.
 */
export function viewFromHash(hash, ids) {
  const id = decodeURIComponent(hash.replace(/^#\/?/, '')).trim().toLowerCase()
  return ids.includes(id) ? id : null
}
