import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, Flame, RotateCcw, Timer } from 'lucide-react'
import {
  FLUENCY_ROUND_SECONDS,
  buildFluencyPrompts,
  buildHintedChunkView,
  buildMicroDictationItem,
  summarizeFluencySession,
  type FluencyRoundRecord,
  type HintLevel
} from '../../domain/learning/fluency'
import { useAppStore } from '../../shared/hooks/use_app_store'
import { MicroDictation } from './MicroDictation'
import { SpokenResponse, type SpokenAttemptSnapshot } from './SpokenResponse'
import { modelAudioTranscript } from './model_audio'

type FluencyTab = 'drill' | 'dictation'

const HINT_OPTIONS: Array<{ id: HintLevel; label: string; description: string }> = [
  {
    id: 'easy',
    label: 'Dễ',
    description: 'Đang bật gợi ý đầy đủ: tình huống, câu mẫu và cụm từ chìa khóa.'
  },
  {
    id: 'medium',
    label: 'Vừa',
    description: 'Đang ở mức Vừa: chỉ hiện khung câu rút gọn để bạn tự điền ý.'
  },
  {
    id: 'hard',
    label: 'Khó',
    description: 'Đang ở mức Khó: chỉ giữ tình huống & gợi ý tiếng Việt để ép phản xạ trực tiếp.'
  }
]

export function FluencyDrillSession({ initialLessonId, onBack }: {
  initialLessonId?: string
  onBack: () => void
}) {
  const lessons = useAppStore((state) => state.lessons)
  const recordDailyStudyActivity = useAppStore((state) => state.recordDailyStudyActivity)
  const prompts = useMemo(() => buildFluencyPrompts(lessons), [lessons])

  const defaultPromptId = useMemo(() => {
    if (initialLessonId) {
      const matched = prompts.find((item) => item.lessonId === initialLessonId)
      if (matched) return matched.id
    }
    return prompts[0]?.id ?? ''
  }, [initialLessonId, prompts])

  const [selectedPromptId, setSelectedPromptId] = useState(defaultPromptId)
  const [activeTab, setActiveTab] = useState<FluencyTab>('drill')
  const [roundIndex, setRoundIndex] = useState<0 | 1 | 2>(0)
  const [hintLevel, setHintLevel] = useState<HintLevel>('easy')
  const [rounds, setRounds] = useState<FluencyRoundRecord[]>([])
  const [currentSnapshot, setCurrentSnapshot] = useState<SpokenAttemptSnapshot | null>(null)
  const [completed, setCompleted] = useState(false)
  const latestSnapshotRef = useRef<SpokenAttemptSnapshot | null>(null)

  const selectedPrompt = prompts.find((item) => item.id === selectedPromptId) ?? prompts[0]

  useEffect(() => {
    latestSnapshotRef.current = currentSnapshot
  }, [currentSnapshot])

  useEffect(() => () => {
    latestSnapshotRef.current?.release?.()
  }, [])

  const dictationItems = useMemo(() => {
    if (!selectedPrompt) return []
    return selectedPrompt.keyChunks.map((chunk) => buildMicroDictationItem(
      `fluency-dict:${selectedPrompt.lessonId}:${chunk.id}`,
      modelAudioTranscript(chunk.modelAudio),
      chunk.meaning,
      chunk.modelAudio
    ))
  }, [selectedPrompt])

  const resetSession = (nextPromptId?: string) => {
    latestSnapshotRef.current?.release?.()
    setCurrentSnapshot(null)
    setRounds([])
    setRoundIndex(0)
    setCompleted(false)
    if (nextPromptId !== undefined) setSelectedPromptId(nextPromptId)
  }

  const handleRoundReady = (snapshot: SpokenAttemptSnapshot | null) => {
    if (currentSnapshot && currentSnapshot !== snapshot) {
      currentSnapshot.release?.()
    }
    setCurrentSnapshot(snapshot)
    if (!snapshot) return

    const targetSeconds = FLUENCY_ROUND_SECONDS[roundIndex]
    const record: FluencyRoundRecord = {
      roundIndex,
      targetSeconds,
      actualSeconds: snapshot.durationSeconds,
      completedAt: new Date().toISOString()
    }

    setRounds((existing) => {
      const filtered = existing.filter((entry) => entry.roundIndex !== roundIndex)
      return [...filtered, record]
    })
  }

  const handleAdvanceRound = () => {
    currentSnapshot?.release?.()
    setCurrentSnapshot(null)
    if (roundIndex === 0) {
      setRoundIndex(1)
      return
    }
    if (roundIndex === 1) {
      setRoundIndex(2)
      return
    }
    recordDailyStudyActivity()
    setCompleted(true)
  }

  const targetSeconds = FLUENCY_ROUND_SECONDS[roundIndex]
  const currentRoundRecorded = rounds.find((entry) => entry.roundIndex === roundIndex)
  const hintMeta = HINT_OPTIONS.find((item) => item.id === hintLevel) ?? HINT_OPTIONS[0]
  const summary = summarizeFluencySession(rounds)

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại Today
      </button>

      <header className="border-b border-zinc-800 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Tăng tốc độ bật câu · Bỏ dịch ngầm</p>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">Phản xạ 60–45–30s</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Nói lặp lại cùng một ý qua 3 lượt rút dần thời gian 60s → 45s → 30s để não truy xuất trực tiếp bằng tiếng Anh.
        </p>
      </header>

      {prompts.length > 0 && selectedPrompt ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
            <label className="flex-1 text-xs font-semibold text-zinc-300">
              Chủ đề luyện phản xạ
              <select
                aria-label="Chọn chủ đề luyện phản xạ"
                value={selectedPrompt.id}
                onChange={(event) => resetSession(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-semibold text-white"
              >
                {prompts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <div role="tablist" aria-label="Chế độ luyện phản xạ" className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'drill'}
                onClick={() => setActiveTab('drill')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${activeTab === 'drill'
                  ? 'bg-purple-700 text-white'
                  : 'text-zinc-300 hover:bg-zinc-800'}`}
              >
                Phản xạ 60–45–30s
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'dictation'}
                onClick={() => setActiveTab('dictation')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${activeTab === 'dictation'
                  ? 'bg-purple-700 text-white'
                  : 'text-zinc-300 hover:bg-zinc-800'}`}
              >
                Nghe điền nối âm
              </button>
            </div>
          </div>

          {activeTab === 'dictation' ? (
            <MicroDictation items={dictationItems} />
          ) : completed ? (
            <section className="space-y-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-emerald-300" />
              <h2 className="text-xl font-black text-white">Đã hoàn thành 3 lượt phản xạ 60 → 45 → 30s</h2>
              <p className="text-sm text-emerald-100">
                Tổng thời lượng nói: {summary.totalSeconds}s · Chuỗi ngày học hôm nay đã được ghi nhận.
              </p>
              <ul className="mx-auto grid max-w-md gap-2 text-left text-sm sm:grid-cols-3">
                {[0, 1, 2].map((idx) => {
                  const target = FLUENCY_ROUND_SECONDS[idx]
                  const recorded = rounds.find((entry) => entry.roundIndex === idx)
                  return (
                    <li key={idx} className="rounded-xl border border-emerald-500/30 bg-zinc-950/60 p-3">
                      <p className="text-xs font-bold text-emerald-200">Lượt {idx + 1} ({target}s):</p>
                      <p className="mt-1 font-mono text-lg font-black text-white">{recorded?.actualSeconds ?? 0}s</p>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => resetSession()}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Luyện lại 3 lượt
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('dictation')}
                  className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-bold text-zinc-200 hover:bg-zinc-800"
                >
                  Chuyển sang Nghe điền nối âm
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                  Quay lại Today
                </button>
              </div>
            </section>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2" aria-label="Tiến độ 3 lượt rút thời gian">
                {FLUENCY_ROUND_SECONDS.map((secondsLimit, idx) => {
                  const recorded = rounds.find((entry) => entry.roundIndex === idx)
                  const isCurrent = roundIndex === idx
                  return (
                    <div
                      key={secondsLimit}
                      className={`rounded-xl border p-3 ${isCurrent
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : recorded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-zinc-800 bg-zinc-900/50 text-zinc-400'}`}
                    >
                      <p className="flex items-center gap-1 text-xs font-bold uppercase">
                        <Timer aria-hidden="true" className="h-3.5 w-3.5" />
                        Lượt {idx + 1} · {secondsLimit}s
                      </p>
                      <p className="mt-1 text-xs">
                        {recorded ? `Đã nói: ${recorded.actualSeconds}s` : isCurrent ? 'Đang luyện' : 'Chờ tới lượt'}
                      </p>
                    </div>
                  )
                })}
              </div>

              <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-black text-white">Tình huống & mức gợi ý</h2>
                  <div role="group" aria-label="Mức gợi ý phản xạ" className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
                    {HINT_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={hintLevel === option.id}
                        onClick={() => setHintLevel(option.id)}
                        className={`rounded-md px-3 py-1 text-xs font-bold ${hintLevel === option.id
                          ? 'bg-purple-700 text-white'
                          : 'text-zinc-300 hover:bg-zinc-800'}`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-cyan-200">{hintMeta.description}</p>
                <p className="text-sm leading-relaxed text-zinc-200">{selectedPrompt.scenario}</p>

                {hintLevel === 'hard' ? (
                  <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100">
                    <strong>Gợi ý tiếng Việt:</strong> {selectedPrompt.cueVietnamese}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {hintLevel === 'easy' && (
                      <p className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-sm text-zinc-200">
                        {selectedPrompt.prompt}
                      </p>
                    )}
                    {selectedPrompt.keyChunks.length > 0 && (
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {selectedPrompt.keyChunks.slice(0, 4).map((chunk) => {
                          const view = buildHintedChunkView(chunk, {}, hintLevel, true, false)
                          return (
                            <li key={chunk.id} className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs">
                              <p className="font-bold text-cyan-300">{chunk.function}</p>
                              {view.displayText && <p className="mt-1 text-sm text-white">{view.displayText}</p>}
                              <p className="mt-1 text-zinc-300">{view.cueLabel}</p>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </section>

              <SpokenResponse
                key={`${selectedPrompt.id}:${roundIndex}`}
                targetSeconds={targetSeconds}
                onReady={handleRoundReady}
              />

              {currentRoundRecorded && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100">
                    <Flame aria-hidden="true" className="h-4 w-4 text-amber-300" />
                    Đã ghi nhận lượt {roundIndex + 1}: {currentRoundRecorded.actualSeconds}s / mục tiêu {targetSeconds}s.
                  </p>
                  <button
                    type="button"
                    onClick={handleAdvanceRound}
                    className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-black text-zinc-950 hover:bg-cyan-300"
                  >
                    {roundIndex < 2 ? `Sang lượt ${roundIndex + 2} (${FLUENCY_ROUND_SECONDS[roundIndex + 1]}s)` : 'Hoàn tất 3 lượt'}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-sm text-zinc-300">
          Chưa có bài học hỗ trợ Fluency Drill.
        </div>
      )}
    </article>
  )
}
