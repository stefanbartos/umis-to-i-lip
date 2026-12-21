import { useCallback, useEffect, useState } from 'react'
import { viewFromHash } from './hash.js'

/**
 * The current section lives in the URL hash (e.g. "#tuner"), so a refresh or a
 * shared link opens the same section, and Back / Forward switch sections.
 * `ids` are the known sections (keep the array stable, e.g. module-level);
 * `fallback` is used when the hash is missing or unknown.
 */
export function useView(ids, fallback) {
  const read = useCallback(
    () => viewFromHash(window.location.hash, ids) ?? fallback,
    [ids, fallback],
  )
  const [view, setView] = useState(read)

  useEffect(() => {
    const sync = () => setView(read())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [read])

  // Show the section in the URL even when it came from the fallback, without
  // adding a history entry.
  useEffect(() => {
    if (viewFromHash(window.location.hash, ids) !== view) {
      window.history.replaceState(null, '', `#${view}`)
    }
  }, [ids, view])

  const go = useCallback((id) => {
    window.location.hash = id
  }, [])

  return [view, go]
}
