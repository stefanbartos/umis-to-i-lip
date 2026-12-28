// The language of the app (screen and spoken guidance), kept in the browser
// and shared through React context.
import { createContext, useContext } from 'react'
import { cs } from './cs.jsx'
import { en } from './en.jsx'
import { sk } from './sk.jsx'

const KEY = 'lip.language'

// name: in the language itself, so the singer finds it whatever the app is set to now.
// locale: for the browser's speech synthesis.
export const LANGUAGES = {
  en: { name: 'English', locale: 'en-US', messages: en },
  sk: { name: 'Slovenčina', locale: 'sk-SK', messages: sk },
  cs: { name: 'Čeština', locale: 'cs-CZ', messages: cs },
}
export const DEFAULT_LANGUAGE = 'en'

// The first of the browser's preferred languages the app has, e.g. "sk-SK" → sk.
export function detectLanguage(preferred = globalThis.navigator?.languages ?? []) {
  return (
    preferred
      .map((tag) => tag.toLowerCase().split('-')[0])
      .find((id) => Object.hasOwn(LANGUAGES, id)) ?? DEFAULT_LANGUAGE
  )
}

// The language picked in Settings, otherwise the browser's.
export function loadLanguage(storage = globalThis.localStorage, preferred = undefined) {
  try {
    const value = storage.getItem(KEY)
    if (Object.hasOwn(LANGUAGES, value)) return value
  } catch {
    // Storage unavailable: fall back to the browser's language.
  }
  return detectLanguage(preferred)
}

export function saveLanguage(language, storage = globalThis.localStorage) {
  if (!Object.hasOwn(LANGUAGES, language)) throw new Error(`Unknown language: ${language}`)
  storage.setItem(KEY, language)
  return language
}

export const LanguageContext = createContext(DEFAULT_LANGUAGE)

export function useLanguage() {
  return LANGUAGES[useContext(LanguageContext)]
}

export function useMessages() {
  return useLanguage().messages
}
