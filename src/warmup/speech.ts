// Spoken guidance with the browser's built-in speech synthesis.
// `locale` is the language to speak, e.g. 'sk-SK'.
function voicesFor(locale: string) {
  const voices = globalThis.speechSynthesis?.getVoices() ?? []
  const language = locale.split('-')[0]
  // Some browsers write the locale as sk_SK.
  return voices.filter((v) => v.lang?.toLowerCase().split(/[-_]/)[0] === language)
}

// With several voices to choose from, take the system default or let the browser pick by language:
// the first one in the list may be a novelty voice (macOS has many English ones).
function pickVoice(locale: string) {
  const voices = voicesFor(locale)
  return voices.find((v) => v.default) ?? (voices.length === 1 ? voices[0] : null)
}

// Voices load asynchronously in some browsers; ask early so they're ready when needed.
export function prepareSpeech() {
  globalThis.speechSynthesis?.getVoices()
}

export function hasVoice(locale: string) {
  return voicesFor(locale).length > 0
}

// Says `text`. Resolves when it has been said, the signal aborts, or (as a safety net) after a while.
export function speak(text: string, locale: string, signal?: AbortSignal) {
  return new Promise<void>((resolve) => {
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
    utterance.lang = locale
    utterance.voice = pickVoice(locale)
    utterance.addEventListener('end', finish)
    utterance.addEventListener('error', finish)
    synth.speak(utterance)
  })
}
