import { describe, expect, it } from 'vitest'
import { EXERCISES, DIRECTIONS } from '../warmup/exercises'
import { LEVELS } from '../intonation/levels'
import { NOTATIONS } from '../pitch/notes'
import { THEMES } from '../settings/theme'
import { DEFAULT_LANGUAGE, detectLanguage, LANGUAGES, loadLanguage, saveLanguage } from './language'

function memoryStorage() {
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) }
}

const ids = (list) => list.map((item) => item.id)

// "warmup.title: string" for every message.
function shape(messages) {
  return Object.entries(messages)
    .flatMap(([section, entries]) =>
      Object.entries(entries).flatMap(([key, value]) =>
        typeof value === 'object' && !value.$$typeof
          ? Object.keys(value).map((id) => `${section}.${key}.${id}`)
          : [`${section}.${key}: ${typeof value}`],
      ),
    )
    .toSorted()
}

describe('browser language', () => {
  it.each([
    [['sk-SK', 'en-US'], 'sk'],
    [['cs'], 'cs'],
    [['CS-cz'], 'cs'],
    [['en-GB', 'sk'], 'en'],
    [['de-DE', 'sk', 'en'], 'sk'],
    [['de-DE'], DEFAULT_LANGUAGE],
    [[], DEFAULT_LANGUAGE],
  ])('%j → %s', (preferred, language) => {
    expect(detectLanguage(preferred)).toBe(language)
  })
})

describe('language storage', () => {
  it("uses the browser's language when nothing is saved", () => {
    expect(loadLanguage(memoryStorage(), ['cs-CZ'])).toBe('cs')
  })

  it('saves and loads the language', () => {
    const storage = memoryStorage()
    saveLanguage('sk', storage)
    expect(loadLanguage(storage, ['cs-CZ'])).toBe('sk')
  })

  it('ignores unknown values', () => {
    const storage = memoryStorage()
    storage.setItem('lip.language', 'xx')
    expect(loadLanguage(storage, ['cs-CZ'])).toBe('cs')
    expect(() => saveLanguage('xx', storage)).toThrow('Unknown language: xx')
  })
})

describe('messages', () => {
  it.each(Object.keys(LANGUAGES))('has the same messages as English: %s', (id) => {
    expect(shape(LANGUAGES[id].messages)).toEqual(shape(LANGUAGES.en.messages))
  })

  it.each(Object.keys(LANGUAGES))(
    'names every exercise, direction, level, theme and notation: %s',
    (id) => {
      const { warmup, speech, intonation, settings } = LANGUAGES[id].messages
      expect(Object.keys(warmup.exercises)).toEqual(ids(EXERCISES))
      expect(Object.keys(speech.exercises)).toEqual(ids(EXERCISES))
      expect(Object.keys(warmup.directions)).toEqual(ids(DIRECTIONS))
      expect(Object.keys(speech.directions)).toEqual(ids(DIRECTIONS))
      expect(Object.keys(intonation.levels)).toEqual(ids(LEVELS))
      expect(Object.keys(settings.themes)).toEqual([...THEMES])
      expect(Object.keys(settings.notations)).toEqual(Object.keys(NOTATIONS))
    },
  )

  it('uses the right Slovak plural', () => {
    const { semitones } = LANGUAGES.sk.messages.range
    expect([1, 2, 4, 5, 24].map(semitones)).toEqual([
      '1 poltón',
      '2 poltóny',
      '4 poltóny',
      '5 poltónov',
      '24 poltónov',
    ])
    expect(LANGUAGES.sk.messages.songs.transposedBy(-2)).toBe('-2 poltóny')
    expect(LANGUAGES.en.messages.songs.transposedBy(1)).toBe('+1 semitone')
  })

  it('uses the right Czech plural', () => {
    const { semitones } = LANGUAGES.cs.messages.range
    expect([1, 2, 4, 5, 24].map(semitones)).toEqual([
      '1 půltón',
      '2 půltóny',
      '4 půltóny',
      '5 půltónů',
      '24 půltónů',
    ])
    expect(LANGUAGES.cs.messages.songs.transposedBy(-2)).toBe('-2 půltóny')
  })
})
