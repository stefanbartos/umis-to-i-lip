// Spoken guidance with the browser's built-in speech synthesis, in Slovak.
const LANG = 'sk-SK'

function slovakVoice() {
  const voices = globalThis.speechSynthesis?.getVoices() ?? []
  return (
    voices.find((v) => v.lang === LANG) ??
    voices.find((v) => v.lang?.toLowerCase().startsWith('sk')) ??
    null
  )
}

// Voices load asynchronously in some browsers; ask early so they're ready when needed.
export function prepareSpeech() {
  globalThis.speechSynthesis?.getVoices()
}

export function hasSlovakVoice() {
  return slovakVoice() !== null
}

// Says `text`. Resolves when it has been said, the signal aborts, or (as a safety net) after a while.
export function speak(text, signal) {
  return new Promise((resolve) => {
    const synth = globalThis.speechSynthesis
    if (!synth || signal?.aborted) return resolve()

    let done = false
    const finish = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      resolve()
    }
    // Some browsers never fire `end`; don't let the warm-up hang on it.
    const timer = setTimeout(finish, 3000 + text.length * 120)
    signal?.addEventListener('abort', () => {
      synth.cancel()
      finish()
    })

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = LANG
    utterance.voice = slovakVoice()
    utterance.addEventListener('end', finish)
    utterance.addEventListener('error', finish)
    synth.speak(utterance)
  })
}
