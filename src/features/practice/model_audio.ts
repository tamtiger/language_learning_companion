import type { ModelAudioSource } from '../../content/schema'

export const MODEL_AUDIO_RATES = [0.75, 0.9, 1, 1.15, 1.25] as const
export type ModelAudioRate = typeof MODEL_AUDIO_RATES[number]

export interface PlayModelAudioOptions {
  onEnded?: () => void
  textOverride?: string
}

export function modelAudioTranscript(source: ModelAudioSource): string {
  return source.kind === 'bundled' ? source.transcript : source.text
}

/** Split multi-sentence or long comma-separated transcripts into short A-B loop segments. */
export function splitAudioPhrases(transcript: string): string[] {
  const trimmed = transcript.trim()
  if (!trimmed) return []
  const sentenceParts = trimmed
    .split(/(?<=[.!?;])\s+/u)
    .map((part) => part.trim())
    .filter(Boolean)

  if (sentenceParts.length > 1) return sentenceParts

  const wordCount = trimmed.split(/\s+/u).length
  if (wordCount > 8) {
    const clauseParts = trimmed
      .split(/(?<=,)\s+/u)
      .map((part) => part.trim())
      .filter(Boolean)
    if (clauseParts.length > 1) return clauseParts
  }

  return [trimmed]
}

export function availableVoiceCount(source: ModelAudioSource): number {
  if (source.kind === 'bundled') return 1
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return 0
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith(source.locale.split('-')[0]))
  return new Set(voices.map((voice) => voice.voiceURI)).size
}

export function playModelAudio(
  source: ModelAudioSource,
  rate: ModelAudioRate = 1,
  options?: PlayModelAudioOptions
): () => void {
  let stopped = false

  if (source.kind === 'bundled') {
    const audio = new Audio(source.src)
    audio.playbackRate = rate
    audio.onended = () => {
      if (!stopped) options?.onEnded?.()
    }
    void audio.play()
    return () => {
      stopped = true
      audio.onended = null
      audio.pause()
      audio.src = ''
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    return () => {
      stopped = true
    }
  }

  const spokenText = options?.textOverride?.trim() ? options.textOverride : source.text
  const utterance = new SpeechSynthesisUtterance(spokenText)
  utterance.lang = source.locale
  utterance.rate = rate
  const voices = window.speechSynthesis.getVoices()
  const locale = source.locale.toLowerCase()
  const language = locale.split('-')[0]
  const matchesHint = (voice: SpeechSynthesisVoice) => source.voiceHints.some((hint) =>
    voice.name.toLowerCase().includes(hint.toLowerCase()))
  utterance.voice = voices.find((voice) => voice.lang.toLowerCase() === locale && matchesHint(voice))
    ?? voices.find((voice) => voice.lang.toLowerCase() === locale)
    ?? voices.find((voice) => voice.lang.toLowerCase().startsWith(`${language}-`) && matchesHint(voice))
    ?? voices.find((voice) => voice.lang.toLowerCase().startsWith(`${language}-`))
    ?? null
  utterance.onend = () => {
    if (!stopped) options?.onEnded?.()
  }
  window.speechSynthesis.speak(utterance)
  return () => {
    stopped = true
    utterance.onend = null
    window.speechSynthesis.cancel()
  }
}
