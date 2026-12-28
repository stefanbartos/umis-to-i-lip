import { describe, expect, it } from 'vitest'
import { FRAME_SIZE, analyseFrame, createDetector } from './detect'

const SAMPLE_RATE = 48000

function sine(frequency: number, amplitude = 0.5) {
  const samples = new Float32Array(FRAME_SIZE)
  for (let i = 0; i < samples.length; i++) {
    samples[i] = amplitude * Math.sin((2 * Math.PI * frequency * i) / SAMPLE_RATE)
  }
  return samples
}

// A voice-like tone: fundamental plus weaker overtones.
function voiceLike(frequency: number) {
  const samples = new Float32Array(FRAME_SIZE)
  for (let i = 0; i < samples.length; i++) {
    const t = (2 * Math.PI * frequency * i) / SAMPLE_RATE
    samples[i] = 0.4 * Math.sin(t) + 0.2 * Math.sin(2 * t) + 0.1 * Math.sin(3 * t)
  }
  return samples
}

describe('analyseFrame', () => {
  const detector = createDetector()

  it.each([
    [110, 'A', 2],
    [220, 'A', 3],
    [261.63, 'C', 4],
    [440, 'A', 4],
    [880, 'A', 5],
  ])('detects a %s Hz sine as %s%s', (frequency, name, octave) => {
    const reading = analyseFrame(detector, sine(frequency), SAMPLE_RATE)
    expect(reading).toMatchObject({ name, octave })
    expect(Math.abs(reading?.cents ?? NaN)).toBeLessThanOrEqual(2)
  })

  it('detects the fundamental of a tone with overtones', () => {
    expect(analyseFrame(detector, voiceLike(196), SAMPLE_RATE)).toMatchObject({
      name: 'G',
      octave: 3,
    })
  })

  it('measures a slightly sharp note', () => {
    const reading = analyseFrame(detector, sine(440 * 2 ** (20 / 1200)), SAMPLE_RATE)
    expect(reading?.cents).toBeGreaterThanOrEqual(18)
    expect(reading?.cents).toBeLessThanOrEqual(22)
  })

  it('ignores silence', () => {
    expect(analyseFrame(detector, new Float32Array(FRAME_SIZE), SAMPLE_RATE)).toBeNull()
  })

  it('ignores very quiet input', () => {
    expect(analyseFrame(detector, sine(440, 0.001), SAMPLE_RATE)).toBeNull()
  })

  it('ignores noise', () => {
    const noise = new Float32Array(FRAME_SIZE).map(() => Math.random() * 2 - 1)
    expect(analyseFrame(detector, noise, SAMPLE_RATE)).toBeNull()
  })
})
