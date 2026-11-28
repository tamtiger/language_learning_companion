export interface SpeechRecognitionHandle {
  stop: () => void
}

interface SpeechRecognitionResultAlternativeLike {
  transcript?: string
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean
  0?: SpeechRecognitionResultAlternativeLike
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionInstanceLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  start: () => void
  stop: () => void
  abort?: () => void
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === 'undefined') return null
  const host = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorLike
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike
  }
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null
}

export function computeWordsPerMinute(transcript: string, durationSeconds: number): number {
  const words = transcript.trim() ? transcript.trim().split(/\s+/u).length : 0
  if (words === 0 || durationSeconds <= 0) return 0
  return Math.round((words / durationSeconds) * 60)
}

export function analyzeKeywordCoverage(
  transcript: string,
  keywords: string[]
): { matched: string[]; missing: string[] } {
  const lower = transcript.toLowerCase()
  const matched: string[] = []
  const missing: string[] = []

  for (const keyword of keywords) {
    const tokens = keyword
      .toLowerCase()
      .split(/[\s/,_-]+/u)
      .filter((token) => token.length >= 3)
    const hit = tokens.length === 0
      ? lower.includes(keyword.toLowerCase())
      : tokens.some((token) => lower.includes(token))
    if (hit) {
      matched.push(keyword)
    } else {
      missing.push(keyword)
    }
  }

  return { matched, missing }
}

export function startLiveSpeechRecognition({
  lang = 'en-US',
  onTranscript,
  onError
}: {
  lang?: string
  onTranscript: (transcript: string) => void
  onError?: (reason: string) => void
}): SpeechRecognitionHandle {
  const Constructor = getSpeechRecognitionConstructor()
  if (!Constructor) {
    return { stop: () => undefined }
  }

  const recognition = new Constructor()
  recognition.continuous = true
  recognition.interimResults = true
  recognition.lang = lang

  recognition.onresult = (event) => {
    const parts: string[] = []
    for (let i = 0; i < event.results.length; i += 1) {
      const piece = event.results[i]?.[0]?.transcript?.trim()
      if (piece) parts.push(piece)
    }
    onTranscript(parts.join(' ').trim())
  }

  recognition.onerror = (event) => {
    onError?.(event.error ?? 'speech-recognition-error')
  }

  try {
    recognition.start()
  } catch {
    onError?.('speech-recognition-start-failed')
  }

  return {
    stop: () => {
      try {
        recognition.stop()
      } catch {
        // Ignore stop errors if recognition never started.
      }
    }
  }
}
