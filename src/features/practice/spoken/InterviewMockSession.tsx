import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Mic, Timer } from 'lucide-react'
import {
  DESIGN_PROMPT,
  MOCK_CONFIG,
  MOCK_KINDS,
  MOCK_PASS_THRESHOLD,
  RUBRIC_CRITERIA,
  RUBRIC_MAX_PER_CRITERION,
  STAR_QUESTIONS,
  buildInterviewMock,
  scoreMock,
  type MockKind,
  type RubricScores
} from '../../../domain/learning/interviewMock'
import { useAppStore } from '../../../shared/hooks/useAppStore'
import {
  LocalMediaError,
  getBrowserMediaSupport,
  startLocalAudioRecording,
  type LocalAudioSession
} from '../../lesson-player/mediaRecorder'

type Phase = 'select' | 'running' | 'rate' | 'done'

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds)
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

function newMockId(now: Date): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? `mock-${crypto.randomUUID()}`
    : `mock-${now.getTime()}`
}

export function InterviewMockSession({ onBack }: { onBack: () => void }) {
  const storyBank = useAppStore((state) => state.storyBank)
  const recordInterviewMock = useAppStore((state) => state.recordInterviewMock)
  const [phase, setPhase] = useState<Phase>('select')
  const [kind, setKind] = useState<MockKind>('star-20')
  const [wantRecording, setWantRecording] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [recorded, setRecorded] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [scores, setScores] = useState<Partial<RubricScores>>({})
  const [saved, setSaved] = useState<ReturnType<typeof scoreMock> | null>(null)
  const startedAt = useRef(0)
  const session = useRef<LocalAudioSession | null>(null)
  const durationSec = useRef(0)
  const finishing = useRef(false)
  const starting = useRef(false)
  const mounted = useRef(true)
  const [isStarting, setIsStarting] = useState(false)

  const config = MOCK_CONFIG[kind]
  const totalSeconds = config.minutes * 60
  const remaining = totalSeconds - elapsed
  const question = kind === 'star-20' ? STAR_QUESTIONS[questionIndex] : null
  const suggestedStory = question
    ? storyBank.find((story) => story.competencyIds.includes(question.competency))
    : undefined
  const mediaSupported = getBrowserMediaSupport() === 'supported'

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      session.current?.dispose()
      session.current = null
    }
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    const timer = window.setInterval(() => {
      setElapsed(Math.min(totalSeconds, Math.floor((Date.now() - startedAt.current) / 1000)))
    }, 500)
    return () => window.clearInterval(timer)
  }, [phase, totalSeconds])

  const finishRun = async () => {
    if (finishing.current) return
    finishing.current = true
    durationSec.current = Math.min(totalSeconds, Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)))
    setElapsed(durationSec.current)
    const owned = session.current
    if (owned) {
      try {
        setAudioUrl(await owned.stop())
        setRecorded(true)
      } catch {
        setNotice('Không tạo được audio; vẫn chấm được bằng rubric.')
        owned.dispose()
        session.current = null
      }
    }
    setPhase('rate')
  }

  useEffect(() => {
    if (phase === 'running' && remaining <= 0) void finishRun()
  // finishRun chỉ phụ thuộc ref và state ổn định trong phase running.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remaining])

  const start = async () => {
    if (starting.current) return
    starting.current = true
    setIsStarting(true)
    finishing.current = false
    setElapsed(0)
    setQuestionIndex(0)
    setScores({})
    setRecorded(false)
    setAudioUrl(null)
    setNotice(null)
    try {
      if (wantRecording) {
        try {
          const next = await startLocalAudioRecording()
          if (!mounted.current) {
            next.dispose()
            return
          }
          session.current = next
        } catch (error) {
          if (!mounted.current) return
          session.current = null
          setNotice(error instanceof LocalMediaError && error.kind === 'denied'
            ? 'Microphone bị từ chối; mock vẫn chạy không ghi âm.'
            : 'Ghi âm không khả dụng; mock vẫn chạy không ghi âm.')
        }
      }
      startedAt.current = Date.now()
      setPhase('running')
    } finally {
      starting.current = false
      if (mounted.current) setIsStarting(false)
    }
  }

  const complete = scoreMockSafe(scores)
  const submit = () => {
    if (!complete) return
    const now = new Date()
    const entry = buildInterviewMock({
      id: newMockId(now), kind, at: now, durationSec: durationSec.current, scores: complete, recorded
    })
    recordInterviewMock(entry)
    setSaved(scoreMock(complete))
    setPhase('done')
  }

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm text-zinc-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại
      </button>
      <h1 className="text-2xl font-black">Mock cổng T7</h1>

      {phase === 'select' && (
        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <fieldset className="space-y-2">
            <legend className="font-bold">Chọn loại mock</legend>
            {MOCK_KINDS.map((option) => (
              <label key={option} className="flex min-h-11 items-center gap-3">
                <input type="radio" name="mock-kind" checked={kind === option} onChange={() => setKind(option)} />
                {MOCK_CONFIG[option].label}
              </label>
            ))}
          </fieldset>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={wantRecording} disabled={!mediaSupported} onChange={(event) => setWantRecording(event.target.checked)} />
            Ghi âm cục bộ (tùy chọn){mediaSupported ? '' : ' - trình duyệt không hỗ trợ'}
          </label>
          <p className="text-sm text-zinc-400">
            Tự chấm 5 tiêu chí, mỗi tiêu chí 0-{RUBRIC_MAX_PER_CRITERION} điểm; đạt khi từ {MOCK_PASS_THRESHOLD}/{RUBRIC_CRITERIA.length * RUBRIC_MAX_PER_CRITERION}. Chỉ điểm số và thời lượng được lưu, không lưu nội dung trả lời hay audio.
          </p>
          <button type="button" disabled={isStarting} onClick={() => void start()} className="min-h-11 rounded-lg bg-purple-600 px-4 font-bold hover:bg-purple-700 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300">
            Bắt đầu {config.minutes} phút
          </button>
        </section>
      )}

      {phase === 'running' && (
        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <p role="timer" aria-label="Thời gian còn lại" className="flex items-center gap-2 text-3xl font-black tabular-nums">
            <Timer aria-hidden="true" className="h-6 w-6" />{formatClock(remaining)}
          </p>
          {session.current && <p className="flex items-center gap-2 text-sm text-emerald-300"><Mic aria-hidden="true" className="h-4 w-4" />Đang ghi âm cục bộ.</p>}
          {notice && <p role="status" className="text-sm text-amber-300">{notice}</p>}
          {question ? (
            <div className="space-y-2" aria-live="polite">
              <p className="text-sm text-zinc-400">Câu {questionIndex + 1}/{STAR_QUESTIONS.length} - {question.competency}</p>
              <p className="text-lg font-semibold">{question.question}</p>
              {suggestedStory && <p className="text-sm text-zinc-300">Story gợi ý từ story bank: {suggestedStory.label}</p>}
              {questionIndex < STAR_QUESTIONS.length - 1 && (
                <button type="button" onClick={() => setQuestionIndex((index) => index + 1)} className="min-h-11 rounded-lg border border-zinc-700 px-4 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
                  Câu tiếp theo
                </button>
              )}
            </div>
          ) : (
            <p className="text-lg font-semibold">{DESIGN_PROMPT}</p>
          )}
          <button type="button" onClick={() => void finishRun()} className="min-h-11 rounded-lg bg-zinc-100 px-4 font-bold text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
            Kết thúc và tự chấm
          </button>
        </section>
      )}

      {phase === 'rate' && (
        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <p className="text-sm text-zinc-300">Đã nói {formatClock(durationSec.current)} / {formatClock(totalSeconds)}. Hãy nghe lại (nếu có ghi âm) rồi tự chấm.</p>
          {audioUrl && <audio controls src={audioUrl} className="w-full" />}
          {notice && <p role="status" className="text-sm text-amber-300">{notice}</p>}
          {RUBRIC_CRITERIA.map((criterion) => (
            <fieldset key={criterion.id} className="space-y-1">
              <legend className="font-semibold">{criterion.label}</legend>
              <p className="text-xs text-zinc-400">{criterion.hint}</p>
              <div className="flex gap-4">
                {([0, 1, 2] as const).map((value) => (
                  <label key={value} className="flex min-h-11 items-center gap-2">
                    <input type="radio" name={`rubric-${criterion.id}`} checked={scores[criterion.id] === value} onChange={() => setScores((current) => ({ ...current, [criterion.id]: value }))} />
                    {value}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button type="button" disabled={!complete} onClick={submit} className="min-h-11 rounded-lg bg-purple-600 px-4 font-bold disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300">
            Lưu kết quả
          </button>
        </section>
      )}

      {phase === 'done' && saved && (
        <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <p role="status" className="text-xl font-black">
            {saved.total}/{saved.max} - {saved.passed ? 'Đạt' : `Chưa đạt (cần ${MOCK_PASS_THRESHOLD}/${saved.max})`}
          </p>
          <button type="button" onClick={() => { session.current?.dispose(); session.current = null; setAudioUrl(null); setSaved(null); setPhase('select') }} className="min-h-11 rounded-lg border border-zinc-700 px-4 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
            Làm mock khác
          </button>
        </section>
      )}
    </article>
  )
}

function scoreMockSafe(scores: Partial<RubricScores>): RubricScores | null {
  return RUBRIC_CRITERIA.every((criterion) => scores[criterion.id] !== undefined) ? (scores as RubricScores) : null
}
