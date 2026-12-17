import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Repeat, Square } from 'lucide-react'
import type { ModelAudioSource } from '../../../content/schema'
import {
  MODEL_AUDIO_RATES,
  modelAudioTranscript,
  playModelAudio,
  splitAudioPhrases,
  type ModelAudioRate,
  type ModelAudioStatus
} from './modelAudio'
import { useVoiceCount } from './useVoiceCount'

const READY_STATUS: ModelAudioStatus = { state: 'ended', message: 'Sẵn sàng phát mẫu.' }

function isEditableOrInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT'
    || tag === 'TEXTAREA'
    || tag === 'SELECT'
    || tag === 'BUTTON'
    || tag === 'A'
    || target.isContentEditable
}

export function ModelAudioPlayer({
  source,
  transcriptVisible = false,
  enableKeyboardShortcuts = false,
  onTranscriptWordClick
}: {
  source: ModelAudioSource
  transcriptVisible?: boolean
  enableKeyboardShortcuts?: boolean
  onTranscriptWordClick?: (word: string) => void
}) {
  const [status, setStatus] = useState<ModelAudioStatus>(READY_STATUS)
  const [rate, setRate] = useState<ModelAudioRate>(1)
  const [loopEnabled, setLoopEnabled] = useState(false)
  const [shadowPauseEnabled, setShadowPauseEnabled] = useState(false)
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const stopRef = useRef<(() => void) | null>(null)
  const loopTimerRef = useRef<number | null>(null)
  const loopEnabledRef = useRef(loopEnabled)
  const shadowPauseRef = useRef(shadowPauseEnabled)
  const rateRef = useRef(rate)

  loopEnabledRef.current = loopEnabled
  shadowPauseRef.current = shadowPauseEnabled
  rateRef.current = rate

  const fullTranscript = modelAudioTranscript(source)
  const phrases = useMemo(() => splitAudioPhrases(fullTranscript), [fullTranscript])
  const selectedText = selectedSegmentIndex !== null && phrases[selectedSegmentIndex]
    ? phrases[selectedSegmentIndex]
    : undefined

  const clearLoopTimer = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearTimeout(loopTimerRef.current)
      loopTimerRef.current = null
    }
  }, [])

  const stopAll = useCallback((nextStatus?: string) => {
    clearLoopTimer()
    const stopPlayback = stopRef.current
    stopRef.current = null
    stopPlayback?.()
    setIsPlaying(false)
    if (nextStatus) setStatus({ state: 'ended', message: nextStatus })
  }, [clearLoopTimer])

  const startPlayback = useCallback((textOverride?: string) => {
    clearLoopTimer()
    stopRef.current?.()
    setIsPlaying(true)
    setStatus({ state: 'loading-voices', message: 'Đang chuẩn bị phát…' })

    stopRef.current = playModelAudio(
      source,
      rateRef.current,
      (next) => {
        setStatus(next)
        if (next.state === 'error' || next.state === 'unavailable') {
          clearLoopTimer()
          setIsPlaying(false)
        }
      },
      {
        textOverride,
        onEnded: () => {
          if (!loopEnabledRef.current) {
            setIsPlaying(false)
            return
          }
          setStatus({
            state: 'ended',
            message: shadowPauseRef.current
              ? 'Tạm nghỉ 3 giây để bạn nhại theo...'
              : 'Chuẩn bị phát lặp lại đoạn đã chọn...'
          })
          clearLoopTimer()
          loopTimerRef.current = window.setTimeout(() => {
            loopTimerRef.current = null
            if (loopEnabledRef.current) startPlayback(textOverride)
          }, shadowPauseRef.current ? 3_000 : 1_000)
        }
      }
    )
  }, [clearLoopTimer, source])

  useEffect(() => {
    setSelectedSegmentIndex(null)
    stopAll('Sẵn sàng phát mẫu.')
    return () => {
      stopAll()
    }
  }, [source, stopAll])

  const isPlayingRef = useRef(isPlaying)
  const selectedTextRef = useRef(selectedText)
  isPlayingRef.current = isPlaying
  selectedTextRef.current = selectedText

  useEffect(() => {
    if (!enableKeyboardShortcuts) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') return
      if (isEditableOrInteractiveTarget(event.target)) return
      event.preventDefault()
      if (isPlayingRef.current) {
        stopAll('Đã dừng phát mẫu.')
      } else {
        startPlayback(selectedTextRef.current)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [enableKeyboardShortcuts, startPlayback, stopAll])

  const count = useVoiceCount(source)

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-950/60 p-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => startPlayback(selectedText)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400 bg-purple-700/30 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-700/50"
        >
          <Play aria-hidden="true" className="h-3.5 w-3.5" />
          Phát mẫu
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={() => stopAll('Đã dừng phát mẫu.')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-600 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
          >
            <Square aria-hidden="true" className="h-3.5 w-3.5" />
            Dừng
          </button>
        )}

        <button
          type="button"
          aria-pressed={loopEnabled}
          onClick={() => {
            const next = !loopEnabled
            setLoopEnabled(next)
            if (!next) {
              clearLoopTimer()
              setStatus({ state: 'ended', message: 'Đã tắt lặp A–B.' })
            }
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold ${loopEnabled
            ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
            : 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'}`}
        >
          <Repeat aria-hidden="true" className="h-3.5 w-3.5" />
          Lặp A–B
        </button>

        <button
          type="button"
          aria-pressed={shadowPauseEnabled}
          onClick={() => setShadowPauseEnabled((current) => !current)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold ${shadowPauseEnabled
            ? 'border-amber-400 bg-amber-400/20 text-amber-100'
            : 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'}`}
        >
          <Pause aria-hidden="true" className="h-3.5 w-3.5" />
          Ngắt nhịp 3s
        </button>

        <span className="text-xs text-zinc-400">
          {source.kind === 'speech-synthesis'
            ? `TTS tổng hợp trên thiết bị · ${count} voice khả dụng · requested locale ${source.locale}`
            : `Audio đóng gói · ${source.speakerId}`}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Tốc độ phát mẫu">
        <span className="text-xs font-semibold text-zinc-400">Tốc độ</span>
        {MODEL_AUDIO_RATES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={rate === option}
            onClick={() => setRate(option)}
            className={`rounded-md border px-2.5 py-1 text-xs font-bold ${rate === option
              ? 'border-purple-400 bg-purple-700 text-white'
              : 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'}`}
          >
            {option}×
          </button>
        ))}
      </div>

      {phrases.length > 1 && (
        <div role="group" aria-label="Chọn đoạn lặp A–B" className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-zinc-400">Đoạn lặp</span>
          <button
            type="button"
            aria-pressed={selectedSegmentIndex === null}
            onClick={() => setSelectedSegmentIndex(null)}
            className={`rounded-md border px-2 py-1 text-xs font-bold ${selectedSegmentIndex === null
              ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
              : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
          >
            Cả câu
          </button>
          {phrases.map((phrase, idx) => (
            <button
              key={`${idx}-${phrase}`}
              type="button"
              aria-pressed={selectedSegmentIndex === idx}
              onClick={() => setSelectedSegmentIndex(idx)}
              className={`rounded-md border px-2 py-1 text-xs font-bold ${selectedSegmentIndex === idx
                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
            >
              Đoạn {idx + 1}
            </button>
          ))}
        </div>
      )}

      {source.kind === 'speech-synthesis' && (
        <p className="mt-2 text-xs text-zinc-400">
          Synthetic device voice: requested locale phụ thuộc voice có trên máy và không thay thế human accent sample.
        </p>
      )}
      <p aria-live="polite" className={status.state === 'error' || status.state === 'unavailable' ? 'mt-2 text-xs text-amber-200' : 'mt-2 text-xs text-zinc-300'}>
        {status.message}
        {status.voice && <span> Giọng: {status.voice.name} ({status.voice.local ? 'tại máy' : 'cần mạng'}).</span>}
      </p>
      {transcriptVisible && (
        <p aria-label="Bản chép audio" lang="en" className="mt-3 rounded-lg bg-zinc-900 p-3 leading-7">
          {onTranscriptWordClick
            ? (selectedText ?? fullTranscript).split(/(\s+)/u).map((part, idx) => {
                if (/^\s+$/u.test(part)) return part
                const cleanWord = part.replace(/^[.,!?;:"'()[\]]+|[.,!?;:"'()[\]]+$/gu, '')
                if (!cleanWord) return part
                return (
                  <button
                    key={`${idx}-${part}`}
                    type="button"
                    aria-label={`Tra từ: ${cleanWord}`}
                    onClick={() => onTranscriptWordClick(cleanWord)}
                    className="rounded px-0.5 underline decoration-dotted decoration-zinc-500 hover:bg-cyan-500/15 hover:text-cyan-200"
                  >
                    {part}
                  </button>
                )
              })
            : (selectedText ?? fullTranscript)}
        </p>
      )}
    </div>
  )
}
