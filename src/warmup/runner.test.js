// The fake sound is stepped through one call at a time, on purpose.
/* oxlint-disable no-await-in-loop */
import { describe, expect, it } from 'vitest'
import { LANGUAGES } from '../i18n/language.js'
import { createWarmUpRunner } from './runner.js'

const range = { lowest: 48, highest: 64 } // lip roll (span 7): roots 50..55 going up

// Fake sound: each call waits until the test lets it finish, or until it's aborted.
function fakeSound() {
  const log = []
  let pending = null
  const wait = (entry, signal) =>
    new Promise((resolve) => {
      log.push(entry)
      pending = resolve
      signal.addEventListener('abort', resolve)
    })
  return {
    log,
    play: (exercise, root, chord, signal) => wait(`${exercise.id}@${root}`, signal),
    speak: (text, signal) => wait(`say: ${text}`, signal),
    // Let the current sound finish and the runner move on.
    async finish() {
      pending?.()
      for (let i = 0; i < 5; i++) await Promise.resolve()
    },
  }
}

function setup(routine, language = 'sk') {
  const sound = fakeSound()
  const states = []
  const runner = createWarmUpRunner({
    routine,
    range,
    phrases: LANGUAGES[language].messages.speech,
    ...sound,
    onUpdate: (s) => states.push(s),
  })
  return { sound, states, runner, last: () => states.at(-1) }
}

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

describe('createWarmUpRunner', () => {
  it('announces each exercise, then plays it on every root', async () => {
    const { sound, runner, last } = setup([{ exerciseId: 'lip-roll', direction: 'up' }])
    runner.start()
    await flush()
    for (let i = 0; i < 8; i++) await sound.finish()
    expect(sound.log).toEqual([
      'say: Bzučanie perami, smerom hore.',
      'lip-roll@50',
      'lip-roll@51',
      'lip-roll@52',
      'lip-roll@53',
      'lip-roll@54',
      'lip-roll@55',
      'say: Rozcvička je hotová. Výborne!',
    ])
    expect(last().status).toBe('done')
  })

  it('announces in the chosen language', async () => {
    const { sound, runner } = setup([{ exerciseId: 'humming', direction: 'up-down' }], 'en')
    runner.start()
    await flush()
    expect(sound.log).toEqual(['say: Humming, up and down.'])
  })

  it('pauses and replays the interrupted step on resume', async () => {
    const { sound, runner, last } = setup([{ exerciseId: 'lip-roll', direction: 'up' }])
    runner.start()
    await flush()
    await sound.finish() // announcement
    await sound.finish() // 50
    runner.pause() // during 51
    await flush()
    expect(last().status).toBe('paused')
    runner.resume()
    await flush()
    expect(sound.log.slice(1)).toEqual(['lip-roll@50', 'lip-roll@51', 'lip-roll@51'])
    expect(last()).toMatchObject({ status: 'playing', stepIndex: 1 })
  })

  it('skips to the next exercise', async () => {
    const { sound, runner, last } = setup([
      { exerciseId: 'lip-roll', direction: 'up' },
      { exerciseId: 'humming', direction: 'down' },
    ])
    runner.start()
    await flush()
    await sound.finish() // announcement
    runner.next() // during the first root
    await flush()
    expect(sound.log.at(-1)).toBe('say: Brumendo, smerom dole.')
    expect(last()).toMatchObject({ status: 'announcing', exerciseIndex: 1 })
  })

  it('stops', async () => {
    const { sound, runner, last } = setup([{ exerciseId: 'lip-roll', direction: 'up' }])
    runner.start()
    await flush()
    await sound.finish()
    runner.stop()
    await flush()
    expect(last().status).toBe('stopped')
    expect(sound.log).toHaveLength(2)
  })
})
