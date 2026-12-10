import { useState } from 'react'
import { ArrowRight, CheckCircle2, Compass, GraduationCap, Unlock, X } from 'lucide-react'
import {
  PLACEMENT_QUESTIONS,
  TEST_OUT_EXAMS,
  evaluateQuickPlacement,
  evaluateTestOut,
  type PlacementResult,
  type TestOutResult
} from '../../../domain/learning/placement'
import type { TestOutLevel } from '../../../infrastructure/storage/learnerPreferences'
import { useAppStore } from '../../../shared/hooks/useAppStore'

type TabKind = 'placement' | 'test-out'

export function PlacementAndTestOutModal({
  onClose,
  onStartLesson
}: {
  onClose: () => void
  onStartLesson: (lessonId: string) => void
}) {
  const lessons = useAppStore((state) => state.lessons)
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const setCefrLevel = useAppStore((state) => state.setCefrLevel)
  const updateLearnerPreferences = useAppStore((state) => state.updateLearnerPreferences)
  const recordTestOut = useAppStore((state) => state.recordTestOut)
  const [tab, setTab] = useState<TabKind>('placement')
  const [goal, setGoal] = useState<'core-80-20' | 'software-engineer'>(
    learnerPreferences.preferredTrack === 'software-engineer' ? 'software-engineer' : 'core-80-20'
  )
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, string>>({})
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null)

  const [testOutLevel, setTestOutLevel] = useState<TestOutLevel>('A2')
  const [testOutAnswers, setTestOutAnswers] = useState<Record<string, string>>({})
  const [testOutResult, setTestOutResult] = useState<TestOutResult | null>(null)

  const submitPlacement = () => {
    const result = evaluateQuickPlacement(placementAnswers, goal, lessons)
    setPlacementResult(result)
    setCefrLevel(result.level)
    updateLearnerPreferences({ preferredTrack: result.track })
  }

  const submitTestOut = () => {
    const result = evaluateTestOut(testOutLevel, testOutAnswers, lessons)
    setTestOutResult(result)
    if (result.passed) {
      recordTestOut(testOutLevel)
      setCefrLevel(result.nextRecommendedLevel)
    }
  }

  const activeExam = TEST_OUT_EXAMS[testOutLevel]

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="placement-modal-title" className="space-y-4 rounded-2xl border border-cyan-500/40 bg-zinc-900 p-5 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Tìm đúng vùng i+1 · Không khóa bài</p>
          <h2 id="placement-modal-title" className="mt-0.5 text-xl font-black text-white">Định vị trình độ & Kiểm tra vượt cấp</h2>
        </div>
        <button
          type="button"
          aria-label="Đóng định vị trình độ"
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div role="tablist" aria-label="Chọn bài kiểm tra" className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'placement'}
          onClick={() => setTab('placement')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold sm:text-sm ${tab === 'placement'
            ? 'bg-purple-700 text-white'
            : 'text-zinc-300 hover:bg-zinc-800'}`}
        >
          <Compass aria-hidden="true" className="h-4 w-4" />
          Định vị nhanh 2 phút
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'test-out'}
          onClick={() => setTab('test-out')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold sm:text-sm ${tab === 'test-out'
            ? 'bg-purple-700 text-white'
            : 'text-zinc-300 hover:bg-zinc-800'}`}
        >
          <GraduationCap aria-hidden="true" className="h-4 w-4" />
          Kiểm tra vượt cấp (Test-out)
        </button>
      </div>

      {tab === 'placement' ? (
        <div className="space-y-4">
          <fieldset className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
            <legend className="px-1 text-xs font-bold text-zinc-200">Mục tiêu ưu tiên của bạn</legend>
            <div className="mt-2 flex flex-wrap gap-4 text-xs font-semibold text-zinc-200 sm:text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="placement-goal"
                  checked={goal === 'core-80-20'}
                  onChange={() => setGoal('core-80-20')}
                  className="accent-cyan-400"
                />
                Tiếng Anh 80/20 (Giao tiếp & công việc chung)
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="placement-goal"
                  checked={goal === 'software-engineer'}
                  onChange={() => setGoal('software-engineer')}
                  className="accent-cyan-400"
                />
                Software Engineer (Standup, Docs, Technical)
              </label>
            </div>
          </fieldset>

          <div className="space-y-3">
            {PLACEMENT_QUESTIONS.map((q) => (
              <fieldset key={q.id} className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5">
                <legend className="px-1 text-xs font-bold text-zinc-100 sm:text-sm">{q.prompt}</legend>
                <div className="mt-2 space-y-1.5">
                  {q.options.map((opt) => (
                    <label key={opt} className="flex cursor-pointer items-start gap-2.5 text-xs text-zinc-200 sm:text-sm">
                      <input
                        type="radio"
                        name={q.id}
                        checked={placementAnswers[q.id] === opt}
                        onChange={() => setPlacementAnswers((curr) => ({ ...curr, [q.id]: opt }))}
                        className="mt-1 accent-purple-500"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <button
            type="button"
            onClick={submitPlacement}
            className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
          >
            Xem trình độ gợi ý
          </button>

          {placementResult && (
            <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm">
              <p className="flex items-center gap-2 font-bold text-emerald-200">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                {placementResult.summary}
              </p>
              <p className="text-xs text-zinc-200">
                Các bài học khác không bị khóa — bạn luôn có thể chọn học tự do trong Catalog.
              </p>
              <button
                type="button"
                onClick={() => onStartLesson(placementResult.recommendedLessonId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-600"
              >
                Bắt đầu bài gợi ý <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn chặng vượt cấp">
            {(['A2', 'B1', 'B2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={testOutLevel === lvl}
                onClick={() => {
                  setTestOutLevel(lvl)
                  setTestOutAnswers({})
                  setTestOutResult(null)
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${testOutLevel === lvl
                  ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
                  : 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
              >
                Chặng {lvl}
              </button>
            ))}
          </div>

          <p className="text-sm font-bold text-white">{activeExam.title}</p>

          <div className="space-y-3">
            {activeExam.questions.map((q) => (
              <fieldset key={q.id} className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5">
                <legend className="px-1 text-xs font-bold text-zinc-100 sm:text-sm">{q.prompt}</legend>
                <div className="mt-2 space-y-1.5">
                  {q.options.map((opt) => (
                    <label key={opt} className="flex cursor-pointer items-start gap-2.5 text-xs text-zinc-200 sm:text-sm">
                      <input
                        type="radio"
                        name={q.id}
                        checked={testOutAnswers[q.id] === opt}
                        onChange={() => setTestOutAnswers((curr) => ({ ...curr, [q.id]: opt }))}
                        className="mt-1 accent-purple-500"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <button
            type="button"
            onClick={submitTestOut}
            className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
          >
            Chấm bài vượt cấp
          </button>

          {testOutResult && (
            <div className={`space-y-2.5 rounded-xl border p-4 text-sm ${testOutResult.passed
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-100'}`}
            >
              <p className="flex items-center gap-2 font-bold">
                <Unlock aria-hidden="true" className="h-4 w-4" />
                {testOutResult.passed
                  ? `Đã vượt chặng ${testOutResult.level} (${testOutResult.score}/${testOutResult.total}) — gợi ý chuyển lên mức ${testOutResult.nextRecommendedLevel}.`
                  : `Đạt ${testOutResult.score}/${testOutResult.total} (cần tối thiểu 3/4 để vượt chặng ${testOutResult.level}).`}
              </p>
              <p className="text-xs text-zinc-200">
                Các bài học khác không bị khóa — bạn luôn có thể chọn học tự do bất cứ lúc nào.
              </p>
              {testOutResult.suggestedLessonId && (
                <button
                  type="button"
                  onClick={() => onStartLesson(testOutResult.suggestedLessonId!)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-600"
                >
                  Mở bài gợi ý mức {testOutResult.passed ? testOutResult.nextRecommendedLevel : testOutResult.level} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
