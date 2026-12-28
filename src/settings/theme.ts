// The colour theme, kept in the browser. "system" follows the device and is not saved.
// The chosen theme goes into <meta name="color-scheme">; index.css maps it to `color-scheme`,
// which picks the colours. index.html applies the saved theme before the first paint.
const KEY = 'lip.theme' // also in index.html

export const THEMES = ['system', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]
export const DEFAULT_THEME: Theme = 'system'

type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function loadTheme(storage: ThemeStorage = globalThis.localStorage): Theme {
  try {
    const value = storage.getItem(KEY)
    return THEMES.find((theme) => theme === value) ?? DEFAULT_THEME
  } catch {
    // Storage unavailable: fall back to the default.
    return DEFAULT_THEME
  }
}

export function saveTheme(theme: Theme, storage: ThemeStorage = globalThis.localStorage): Theme {
  if (!THEMES.includes(theme)) throw new Error(`Unknown theme: ${theme}`)
  if (theme === DEFAULT_THEME) storage.removeItem(KEY)
  else storage.setItem(KEY, theme)
  return theme
}

export function applyTheme(theme: Theme) {
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', theme === 'system' ? 'light dark' : theme)
}
