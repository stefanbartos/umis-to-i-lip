import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages, type Messages } from '../i18n/language.ts'
import { FRAME_SIZE, analyseFrame, createDetector, type Reading } from './detect.ts'

// How often to read the pitch. ~30 per second is smooth and cheap.
const READ_INTERVAL_MS = 1000 / 30
// Keep showing the last note this long after the voice drops out, so short dips don't flicker.
const HOLD_MS = 250

// Browser processing distorts the voice, so it is all turned off (see AGENTS.md).
const MIC_CONSTRAINTS = {
  audio: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  },
}

type Status = 'idle' | 'starting' | 'listening' | 'error'
type MicError = keyof Messages['microphone']

interface Session {
  stream: MediaStream
  context: AudioContext
  frame: number
  lastRead: number
  lastHeard: number
}

// The key of the message to show (see `microphone` in src/i18n).
function micErrorKey(error: unknown): MicError {
  switch (error instanceof Error ? error.name : null) {
    case 'NotAllowedError':
      return 'blocked'
    case 'NotFoundError':
      return 'notFound'
    case 'NotReadableError':
      return 'busy'
    default:
      return 'failed'
  }
}

// Listens to the microphone and returns the current reading.
// Runs on the main thread; move to an AudioWorklet only if the UI stutters.
export function usePitch() {
  const { microphone } = useMessages()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<MicError | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const session = useRef<Session | null>(null)
  // Bumped by stop(), so a start() still waiting for the microphone knows to give up.
  const generation = useRef(0)

  const stop = useCallback(() => {
    generation.current += 1
    const s = session.current
    session.current = null
    if (s) {
      cancelAnimationFrame(s.frame)
      s.stream.getTracks().forEach((track) => track.stop())
      s.context.close()
    }
    setReading(null)
    setStatus('idle')
  }, [])

  // Must be called from a click: browsers only start audio after a user gesture.
  // Resolves to true once the microphone is listening.
  const start = useCallback(async () => {
    if (session.current) return true
    const myGeneration = generation.current
    setStatus('starting')
    setError(null)
    // Created before any await, while the click still counts as a user gesture (Safari).
    const context = new AudioContext()

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS)
    } catch (e) {
      context.close()
      if (generation.current !== myGeneration) return false
      setError(micErrorKey(e))
      setStatus('error')
      return false
    }
    if (generation.current !== myGeneration || session.current) {
      stream.getTracks().forEach((track) => track.stop())
      context.close()
      return false
    }

    const analyser = context.createAnalyser()
    analyser.fftSize = FRAME_SIZE
    context.createMediaStreamSource(stream).connect(analyser)

    const detector = createDetector(analyser.fftSize)
    const samples = new Float32Array(analyser.fftSize)
    const s: Session = { stream, context, frame: 0, lastRead: 0, lastHeard: -Infinity }
    session.current = s

    const tick = (now: number) => {
      if (session.current !== s) return
      if (now - s.lastRead >= READ_INTERVAL_MS) {
        s.lastRead = now
        analyser.getFloatTimeDomainData(samples)
        const next = analyseFrame(detector, samples, context.sampleRate)
        if (next) {
          s.lastHeard = now
          setReading(next)
        } else if (now - s.lastHeard > HOLD_MS) {
          setReading(null)
        }
      }
      s.frame = requestAnimationFrame(tick)
    }
    s.frame = requestAnimationFrame(tick)
    setStatus('listening')
    return true
  }, [])

  useEffect(() => stop, [stop])

  return { status, error: error && microphone[error], reading, start, stop }
}
