import { describe, expect, it } from 'vitest'
import { isChord, parseSong, transposeChord, usesGermanNotation } from './chords'

describe('isChord', () => {
  it.each([
    'C',
    'Am',
    'F#m7',
    'Bb',
    'Ebmaj7',
    'Dsus4',
    'Asus2',
    'G/H',
    'C/E',
    'Hmi',
    'Cis',
    'Fism',
    'Adim',
    'E7(b9)',
  ])('accepts %s', (c) => expect(isChord(c)).toBe(true))
  it.each(['ja', 'Ako', 'Hej', 'Chlap', 'Ever', 'Am I', 'Do'])('rejects %s', (c) =>
    expect(isChord(c)).toBe(false),
  )
})

describe('transposeChord', () => {
  it('moves a chord up and down by semitones', () => {
    expect(transposeChord('C', 1)).toBe('C#')
    expect(transposeChord('C', -1)).toBe('B')
    expect(transposeChord('Am', 2)).toBe('Bm')
    expect(transposeChord('F#m7', 1)).toBe('Gm7')
    expect(transposeChord('Bb', 2)).toBe('C')
    expect(transposeChord('G', 1)).toBe('Ab')
  })

  it('transposes the bass of a slash chord', () => {
    expect(transposeChord('D/F#', 2)).toBe('E/Ab')
    expect(transposeChord('C/E', -2)).toBe('Bb/D')
  })

  it('leaves the chord as written when the shift is a whole octave', () => {
    expect(transposeChord('Cis', 0)).toBe('Cis')
    expect(transposeChord('Db', 12)).toBe('Db')
  })

  it('uses H and B in Czech/Slovak notation', () => {
    expect(transposeChord('A', 2, true)).toBe('H')
    expect(transposeChord('A', 1, true)).toBe('B')
    expect(transposeChord('H', 1, true)).toBe('C')
    expect(transposeChord('B', 2, true)).toBe('C')
    expect(transposeChord('Cis', 1, true)).toBe('D')
  })
})

describe('usesGermanNotation', () => {
  it('detects H in inline and chord-line songs', () => {
    expect(usesGermanNotation('[Hmi]la la')).toBe(true)
    expect(usesGermanNotation('G   D/H\nla la')).toBe(true)
    expect(usesGermanNotation('[Bm]la la')).toBe(false)
  })
})

function firstSegments(text: string) {
  const [line] = parseSong(text)
  return line.type === 'line' ? line.segments : []
}

describe('parseSong', () => {
  it('reads inline chords', () => {
    expect(parseSong('[Am]Hello [F]world')).toEqual([
      {
        type: 'line',
        segments: [
          { chord: 'Am', text: 'Hello ' },
          { chord: 'F', text: 'world' },
        ],
      },
    ])
  })

  it('keeps text before the first chord', () => {
    expect(firstSegments('Oh [C]yes')).toEqual([
      { chord: null, text: 'Oh ' },
      { chord: 'C', text: 'yes' },
    ])
  })

  it('merges a chord line into the lyric line below it', () => {
    expect(firstSegments('Am    F\nHello world')).toEqual([
      { chord: 'Am', text: 'Hello ' },
      { chord: 'F', text: 'world' },
    ])
  })

  it('keeps a chord line without lyrics', () => {
    expect(firstSegments('C  G\n\nla').map((s) => s.chord)).toEqual(['C', 'G'])
  })

  it('reads headings and empty lines', () => {
    expect(parseSong('{Refrén}\n\nla')).toEqual([
      { type: 'heading', text: 'Refrén' },
      { type: 'line', segments: [] },
      { type: 'line', segments: [{ chord: null, text: 'la' }] },
    ])
    expect(parseSong('Sloha 1:')[0]).toEqual({ type: 'heading', text: 'Sloha 1:' })
  })
})
