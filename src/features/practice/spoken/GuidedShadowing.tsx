import { useEffect, useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, Check, ChevronLeft, ChevronRight, Ear } from 'lucide-react'
import type { LearningLoopV1 } from '../../../content/schema'
import { buildHintedChunkView, buildMicroDictationItem, type HintLevel } from '../../../domain/learning/fluency'
import { lookupPhraseContextual, type PhraseLookupEntry } from '../../../domain/learning/phraseLookup'
import { languageOf } from '../../../shared/lang'
import { useAppStore } from '../../../shared/hooks/useAppStore'
import { MicroDictation } from './MicroDictation'
import { ShadowingLookupCard } from './ShadowingLookupCard'
import { ShadowingSpeechPanel, ShadowingSpeechToolbarButtons } from './ShadowingSpeechPanel'
import { ModelAudioPlayer } from '../shared/ModelAudioPlayer'
import { modelAudioTranscript } from '../shared/modelAudio'

const STEP_LABEL: Record<LearningLoopV1['shadowingSteps'][number], string> = {
  listen: 'Nghe để hiểu ý',
  'chunk-shadow': 'Shadow từng chunk',
  'full-shadow': 'Shadow cả câu',
  'delayed-imitation': 'Đợi 3 giây rồi nói lại',
  variation: 'Thay dữ kiện và tự nói'
}

const HINT_LEVEL_OPTIONS: Array<{ id: HintLevel; label: string }> = [
  { id: 'easy', label: 'Dễ' },
  { id: 'medium', label: 'Vừa' },
  { id: 'hard', label: 'Khó' }
]

export function GuidedShadowing({ lessonId, chunks, steps, initialIndex, onIndexChange, onComplete }: {
  lessonId?: string
  chunks: LearningLoopV1['chunks']
  steps: LearningLoopV1['shadowingSteps']
  /** Step to resume at; ignored when out of range. */
  initialIndex?: number
  onIndexChange?: (index: number) => void
  onComplete: (stepIds: string[]) => void
}) {
  const [stepIndex, setStepIndexState] = useState(initialIndex !== undefined && initialIndex < steps.length ? initialIndex : 0)
  const setStepIndex = (next: number) => {
    setStepIndexState(next)
    onIndexChange?.(next)
  }
  const [chunkIndex, setChunkIndex] = useState(0)
  const [hintLevel, setHintLevel] = useState<HintLevel>('easy')
  const [dictationOpen, setDictationOpen] = useState(false)
  const [speechCheckOpen, setSpeechCheckOpen] = useState(false)
  const [isRecordingTake, setIsRecordingTake] = useState(false)
  const [slotValues, setSlotValues] = useState<Record<string, string>>({})
  const [lookupResult, setLookupResult] = useState<{ entry: PhraseLookupEntry; saved: boolean } | null>(null)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const lessons = useAppStore((state) => state.lessons)
  const savedCardIds = useAppStore((state) => state.savedCardIds)
  const toggleSavedCard = useAppStore((state) => state.toggleSavedCard)
  const saveCoachSrsCard = useAppStore((state) => state.saveCoachSrsCard)

  useEffect(() => {
    if (chunks.length <= 1) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const target = event.target
      if (
        target instanceof HTMLElement
        && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      setChunkIndex((current) => {
        if (event.key === 'ArrowRight') return Math.min(chunks.length - 1, current + 1)
        return Math.max(0, current - 1)
      })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [chunks.length])

  const handleTranscriptWordClick = (word: string) => {
    const result = lookupPhraseContextual(word, lessons)
    if (!result.ok) {
      setLookupError(result.error)
      setLookupResult(null)
      return
    }
    setLookupError(null)
    setLookupResult({ entry: result.entry, saved: false })
  }

  const step = steps[stepIndex]
  const safeChunkIndex = Math.min(chunkIndex, Math.max(0, chunks.length - 1))
  const chunk = chunks[safeChunkIndex]
  const chunkCardId = lessonId ? `chunk:${lessonId}:${chunk.id}` : null
  const isSaved = chunkCardId ? savedCardIds.includes(chunkCardId) : false
  const last = stepIndex === steps.length - 1
  const defaultShowTranscript = step === 'chunk-shadow' || step === 'full-shadow'
  const defaultShowText = defaultShowTranscript || step === 'variation'

  const hintedView = buildHintedChunkView(
    chunk,
    slotValues,
    hintLevel,
    defaultShowText,
    defaultShowTranscript
  )

  const dictationItems = useMemo(
    () => chunks.map((item) => buildMicroDictationItem(
      `dict:${item.id}`,
      modelAudioTranscript(item.modelAudio),
      item.meaning,
      item.modelAudio
    )),
    [chunks]
  )
  return (
    <section aria-labelledby="shadowing-title" className="space-y-4 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Luyện theo cụm câu</p>
          <h3 id="shadowing-title" className="mt-1 text-xl font-black">{STEP_LABEL[step]}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Mức gợi ý" className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
            {HINT_LEVEL_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={hintLevel === option.id}
                onClick={() => setHintLevel(option.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${hintLevel === option.id
                  ? 'bg-purple-700 text-white'
                  : 'text-zinc-300 hover:bg-zinc-800'}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-expanded={dictationOpen}
            onClick={() => setDictationOpen((open) => !open)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${dictationOpen
              ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
              : 'border-zinc-700 text-zinc-200 hover:border-cyan-400/60 hover:text-cyan-200'}`}
          >
            <Ear aria-hidden="true" className="h-3.5 w-3.5" />
            Nghe điền nối âm
          </button>

          <ShadowingSpeechToolbarButtons
            speechCheckOpen={speechCheckOpen}
            onToggleSpeechCheck={() => setSpeechCheckOpen((open) => !open)}
            isRecordingTake={isRecordingTake}
            onToggleRecording={() => setIsRecordingTake((current) => !current)}
          />

          {chunkCardId && (
            <button
              type="button"
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Đã lưu ôn cụm câu này' : '+ Ôn tập cụm câu này'}
              onClick={() => toggleSavedCard(chunkCardId)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${isSaved
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-zinc-700 text-zinc-200 hover:border-cyan-400/60 hover:text-cyan-200'}`}
            >
              {isSaved ? <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" /> : <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />}
              {isSaved ? 'Đã lưu ôn' : '+ Ôn tập'}
            </button>
          )}
          <p aria-live="polite" className="flex flex-wrap gap-2 text-xs font-semibold text-zinc-300">
            <span className="rounded-md bg-zinc-800 px-2 py-1">Chunk {safeChunkIndex + 1}/{chunks.length}</span>
            <span className="rounded-md bg-zinc-800 px-2 py-1">Bước {stepIndex + 1}/{steps.length}</span>
          </p>
        </div>
      </div>

      {chunks.length > 1 && (
        <div role="group" aria-label="Chọn cụm câu cần luyện" className="flex flex-wrap gap-2">
          {chunks.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Chọn chunk ${idx + 1}: ${item.function}`}
              aria-pressed={idx === safeChunkIndex}
              onClick={() => setChunkIndex(idx)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${idx === safeChunkIndex ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
            >
              {idx + 1}. {item.function}
            </button>
          ))}
        </div>
      )}

      <ModelAudioPlayer
        source={chunk.modelAudio}
        transcriptVisible={hintedView.showTranscript}
        enableKeyboardShortcuts
        onTranscriptWordClick={handleTranscriptWordClick}
      />

      <ShadowingLookupCard
        lookupResult={lookupResult}
        lookupError={lookupError}
        onSaveSrs={() => {
          if (!lookupResult) return
          saveCoachSrsCard(lookupResult.entry.phrase, lookupResult.entry.meaningVi, lessonId ?? 'shadowing')
          setLookupResult((curr) => (curr ? { ...curr, saved: true } : null))
        }}
        onClose={() => {
          setLookupResult(null)
          setLookupError(null)
        }}
      />

      <ShadowingSpeechPanel
        expectedText={modelAudioTranscript(chunk.modelAudio)}
        locale={chunk.modelAudio.kind === 'speech-synthesis' ? chunk.modelAudio.locale : 'en-US'}
        speechCheckOpen={speechCheckOpen}
        isRecordingTake={isRecordingTake}
        onToggleRecordingState={setIsRecordingTake}
      />

      {hintedView.displayText && (
        <p lang={languageOf(chunk.text)} className="leading-7"><strong>{chunk.function}:</strong> {hintedView.displayText}</p>
      )}
      {hintLevel !== 'easy' && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-200">
          <strong>Gợi ý ý nghĩa:</strong> ({chunk.function}) {hintedView.cueLabel}
        </p>
      )}
      {hintedView.showStress && chunk.stressPattern && (
        <p className="text-sm text-purple-200">Stress: {chunk.stressPattern}</p>
      )}
      {step === 'delayed-imitation' && (
        <p className="text-sm text-zinc-300">Phát mẫu, chờ ba giây, sau đó nói mà không nhìn transcript.</p>
      )}
      {step === 'variation' && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
          <p className="text-sm text-zinc-300">Điền dữ kiện thực tế của bạn vào các slot ({chunk.slots.join(', ')}) rồi tự nói to câu hoàn chỉnh:</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {chunk.slots.map((slot) => (
              <label key={slot} className="block text-xs font-semibold text-zinc-300">
                Thay {slot}
                <input
                  type="text"
                  aria-label={`Slot ${slot}`}
                  value={slotValues[`${chunk.id}:${slot}`] ?? ''}
                  onChange={(event) => setSlotValues((current) => ({
                    ...current,
                    [`${chunk.id}:${slot}`]: event.target.value
                  }))}
                  placeholder={`Ví dụ cho ${slot}...`}
                  className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-zinc-100"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {dictationOpen && (
        <MicroDictation items={dictationItems} />
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 font-bold disabled:opacity-30" aria-label="Quay lại bước trước">
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />Quay lại
        </button>
        <button type="button" onClick={() => last ? onComplete([...steps]) : setStepIndex(stepIndex + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-bold text-zinc-950">
          {last ? <Check aria-hidden="true" className="h-4 w-4" /> : null}
          {last ? 'Hoàn thành Sentence chunks' : 'Hoàn thành bước này'}
          {!last ? <ChevronRight aria-hidden="true" className="h-4 w-4" /> : null}
        </button>
      </div>
    </section>
  )
}
