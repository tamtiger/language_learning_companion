import { afterEach, describe, expect, it, vi } from 'vitest'
import { MODEL_AUDIO_RATES, playModelAudio, splitAudioPhrases } from '@/features/practice/shared/modelAudio'

describe('playModelAudio playback rate and phrase splitting', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('exposes the 5 listening speeds from 0.75x to 1.25x', () => {
    expect(MODEL_AUDIO_RATES).toEqual([0.75, 0.9, 1, 1.15, 1.25])
  })

  it('passes selected rate, textOverride, and onEnded callback to speech synthesis', () => {
    const speak = vi.fn()
    const onEnded = vi.fn()
    class Utterance {
      lang = ''
      rate = 1
      voice: SpeechSynthesisVoice | null = null
      onend: (() => void) | null = null
      text: string
      constructor(text: string) { this.text = text }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [{ name: 'English UK', lang: 'en-GB', voiceURI: 'uk', localService: true } as SpeechSynthesisVoice], speak, cancel: vi.fn() }
    })

    const source = { kind: 'speech-synthesis' as const, text: 'First sentence. Second sentence.', locale: 'en-GB', voiceHints: ['English UK'] }
    const stop = playModelAudio(source, 0.75, undefined, { textOverride: 'First sentence.', onEnded })

    expect(speak).toHaveBeenCalledOnce()
    const spoken = speak.mock.calls[0][0] as Utterance
    expect(spoken).toMatchObject({ text: 'First sentence.', lang: 'en-GB', rate: 0.75 })
    spoken.onend?.()
    expect(onEnded).toHaveBeenCalledOnce()

    stop()
    spoken.onend?.()
    expect(onEnded).toHaveBeenCalledOnce()
  })

  it('prefers a voice from the requested locale over a generic voice hint', () => {
    const speak = vi.fn()
    class Utterance {
      lang = ''
      rate = 1
      voice: SpeechSynthesisVoice | null = null
      text: string
      constructor(text: string) { this.text = text }
    }
    const usVoice = { name: 'English US', lang: 'en-US', voiceURI: 'us' } as SpeechSynthesisVoice
    const auVoice = { name: 'English Australia', lang: 'en-AU', voiceURI: 'au' } as SpeechSynthesisVoice
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [usVoice, auVoice], speak, cancel: vi.fn() }
    })

    const source = { kind: 'speech-synthesis' as const, text: 'Review the change.', locale: 'en-AU', voiceHints: ['English'] }
    playModelAudio(source)

    expect(speak.mock.calls[0][0].voice).toBe(auVoice)
  })

  it('splits multi-sentence or long clause transcripts cleanly for A-B segment looping', () => {
    expect(splitAudioPhrases('Yesterday I fixed the timeout. Next I will add tests.')).toEqual([
      'Yesterday I fixed the timeout.',
      'Next I will add tests.'
    ])
    expect(splitAudioPhrases('Because the staging database timed out under load, we paused the rollout today.')).toEqual([
      'Because the staging database timed out under load,',
      'we paused the rollout today.'
    ])
  })
})
