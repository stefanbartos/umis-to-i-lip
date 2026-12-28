// The language of the app (screen and spoken guidance), kept in the browser
// and shared through React context.
import { createContext, useContext } from 'react'
import { cs } from './cs'
import { en, type Messages } from './en'
import { sk } from './sk'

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
export const LANGUAGE_IDS = Object.keys(LANGUAGES) as LanguageId[]
export const DEFAULT_LANGUAGE: LanguageId = 'en'

const isLanguage = (value: string | null): value is LanguageId =>
  value !== null && Object.hasOwn(LANGUAGES, value)

// The first of the browser's preferred languages the app has, e.g. "sk-SK" → sk.
export function detectLanguage(
  preferred: readonly string[] = globalThis.navigator?.languages ?? [],
): LanguageId {
  return (
    preferred.map((tag) => tag.toLowerCase().split('-')[0]).find((id) => isLanguage(id)) ??
    DEFAULT_LANGUAGE
  )
}

// The language picked in Settings, otherwise the browser's.
export function loadLanguage(
  storage: Pick<Storage, 'getItem'> = globalThis.localStorage,
  preferred?: readonly string[],
): LanguageId {
  try {
    const value = storage.getItem(KEY)
    if (isLanguage(value)) return value
  } catch {
    // Storage unavailable: fall back to the browser's language.
  }
  return detectLanguage(preferred)
}

export function saveLanguage(
  language: LanguageId,
  storage: Pick<Storage, 'setItem'> = globalThis.localStorage,
): LanguageId {
  if (!isLanguage(language)) throw new Error(`Unknown language: ${language}`)
  storage.setItem(KEY, language)
  return language
}

export const LanguageContext = createContext<LanguageId>(DEFAULT_LANGUAGE)

export function useLanguage() {
  return LANGUAGES[useContext(LanguageContext)]
}

export function useMessages() {
  return useLanguage().messages
}
