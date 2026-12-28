import { describe, expect, it } from 'vitest'
import { DEFAULT_THEME, loadTheme, saveTheme, type Theme } from './theme'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  }
}

describe('theme storage', () => {
  it('follows the device when nothing is saved', () => {
    expect(loadTheme(memoryStorage())).toBe('system')
  })

  it('saves and loads the theme', () => {
    const storage = memoryStorage()
    saveTheme('dark', storage)
    expect(loadTheme(storage)).toBe('dark')
    saveTheme('light', storage)
    expect(loadTheme(storage)).toBe('light')
  })

  it('removes the saved theme when going back to the device theme', () => {
    const storage = memoryStorage()
    saveTheme('dark', storage)
    saveTheme('system', storage)
    expect(storage.getItem('lip.theme')).toBeNull()
  })

  it('ignores unknown values', () => {
    const storage = memoryStorage()
    storage.setItem('lip.theme', 'pink')
    expect(loadTheme(storage)).toBe(DEFAULT_THEME)
    expect(() => saveTheme('pink' as Theme, storage)).toThrow('Unknown theme: pink')
  })
})
