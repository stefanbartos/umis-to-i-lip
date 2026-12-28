// The language of the app (screen and spoken guidance), kept in the browser
// and shared through React context.
import { createContext, useContext } from 'react'
import { cs } from './cs.tsx'
import { en, type Messages } from './en.tsx'
import { sk } from './sk.tsx'

export type { Messages }

const KEY = 'lip.language'

// name: in the language itself, so the singer finds it whatever the app is set to now.
// locale: for the browser's speech synthesis.
export type LanguageId = 'en' | 'sk' | 'cs'

interface Language {
  name: string
  locale: string
  messages: Messages
}

export const LANGUAGES: Record<LanguageId, Language> = {
  en: { name: 'English', locale: 'en-US', messages: en },
  sk: { name: 'Slovenčina', locale: 'sk-SK', messages: sk },
  cs: { name: 'Čeština', locale: 'cs-CZ', messages: cs },
}
export const DEFAULT_LANGUAGE: LanguageId = 'en'

const isLanguage = (value: string | null): value is LanguageId =>
  value !== null && Object.hasOwn(LANGUAGES, value)

export function loadLanguage(
  storage: Pick<Storage, 'getItem'> = globalThis.localStorage,
): LanguageId {
  try {
    const value = storage.getItem(KEY)
    if (isLanguage(value)) return value
  } catch {
    // Storage unavailable: fall back to the default.
  }
  return DEFAULT_LANGUAGE
}

export function saveLanguage(
  language: LanguageId,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): LanguageId {
  if (!isLanguage(language)) throw new Error(`Unknown language: ${language}`)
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
