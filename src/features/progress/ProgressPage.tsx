import type { CanonicalLesson, CapabilityId } from '../../content/schema'
import { assessTransfer, type EvidenceContract, type TransferReason } from '../../domain/progress/progress'
import { useAppStore } from '../../shared/hooks/use_app_store'
import { CAPABILITY_LABELS } from '../catalog/CatalogPage'

const REASON_LABELS: Record<TransferReason, string> = {
  incomplete: 'Không phải transfer hoàn chỉnh',
  'lesson-mismatch': 'Evidence không thuộc đúng lesson',
  'task-mismatch': 'Evidence không thuộc đúng task',
  'capability-mismatch': 'Evidence không thuộc đúng capability',
  'rubric-mismatch': 'Rubric evidence không khớp task hiện tại',
  'rubric-not-rated': 'Rubric chưa được đánh giá đủ',
  'rubric-gap': 'Còn tiêu chí rubric chưa đạt',
  'used-vietnamese': 'Đã dùng tiếng Việt',
  'used-translation': 'Đã dùng công cụ dịch',
  'used-model-answer': 'Đã dùng model answer',
  'too-many-hints': 'Vượt số gợi ý cho phép',
  'preparation-overtime': 'Vượt thời gian chuẩn bị cho phép',
  'too-short': 'Bài viết ngắn hơn yêu cầu',
  'too-long': 'Output dài hơn yêu cầu',
  overtime: 'Vượt thời gian cho phép',
  'listen-back-missing': 'Chưa nghe lại và hoàn tất listener checklist',
  'interaction-incomplete': 'Chưa hoàn thành đủ lượt clarification/repair'
}

function formatTransferReason(reason: TransferReason, isSpoken: boolean): string {
  if (reason === 'too-short') {
    return isSpoken ? 'Thời lượng nói ngắn hơn yêu cầu' : 'Bài viết ngắn hơn yêu cầu'
  }
  return REASON_LABELS[reason]
}

function evidenceContract(lesson: CanonicalLesson | undefined): EvidenceContract {
  const task = lesson?.performanceTask
  if (!task) return {
    expectedLessonId: lesson?.lessonId ?? '',
    expectedTaskId: '',
    expectedCapabilityId: lesson?.capabilities[0] ?? null,
    forbidVietnamese: true,
    forbidTranslation: true,
    forbidModelAnswer: true,
    maxHints: 0,
    maxPreparationSeconds: Number.MAX_SAFE_INTEGER,
    requiredRubricIds: [],
    timeLimitSeconds: Number.MAX_SAFE_INTEGER
  }
  const shared = {
    expectedLessonId: lesson.lessonId,
    expectedTaskId: task.id,
    expectedCapabilityId: lesson.capabilities[0] ?? null,
    forbidVietnamese: task.independenceContract.noVietnamese,
    forbidTranslation: task.independenceContract.noTranslation,
    forbidModelAnswer: task.independenceContract.noModelAnswer,
    maxHints: task.independenceContract.maxHints,
    maxPreparationSeconds: task.independenceContract.preparationSeconds,
    requiredRubricIds: task.rubric.map((item) => item.id),
    timeLimitSeconds: task.outputContract.timeLimitSeconds
  }
  const isPilot = lesson.workflowTags.includes('p0-pilot')
  return task.mode === 'spoken'
    ? {
        ...shared,
        targetSeconds: task.outputContract.targetSeconds,
        requireListenBack: isPilot,
        requiredInteractionTurnIds: isPilot ? task.learningLoop?.interactionTurns.map((turn) => turn.id) : undefined
      }
    : {
        ...shared,
        minWords: task.outputContract.minWords,
        maxWords: task.outputContract.maxWords
      }
}

export function ProgressPage() {
  const { lessonProgress, lessons } = useAppStore()
  const attempts = Object.values(lessonProgress).flatMap((progress) => progress.recentAttempts)
  const lessonsById = new Map(lessons.map((lesson) => [lesson.lessonId, lesson]))
  const ids = Object.keys(CAPABILITY_LABELS) as CapabilityId[]

  return (
    <section aria-labelledby="progress-title" className="space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-purple-400">Bằng chứng thực hành</p>
        <h1 id="progress-title" className="mt-2 text-3xl font-black">Tiến bộ theo kỹ năng</h1>
        <p className="mt-2 text-zinc-400">Không có điểm năng lực bí ẩn—chỉ hiển thị kết quả bạn đã tự thực hành.</p>
        <p className="mt-2 text-sm text-zinc-400">Transfer đạt chuẩn khi đạt đủ tiêu chí, đúng độ dài/thời lượng và tự làm độc lập. Chi tiết hiển thị tối đa 50 lượt gần nhất của mỗi bài.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {ids.map((id) => {
          const totalAttempts = lessons
            .filter((lesson) => lesson.capabilities.includes(id))
            .reduce((total, lesson) => total + (lessonProgress[lesson.lessonId]?.attemptCount ?? 0), 0)
          const recentCapabilityAttempts = attempts.filter((attempt) =>
            lessonsById.get(attempt.lessonId)?.capabilities.includes(id)
          )
          const transfers = recentCapabilityAttempts.filter((attempt) => attempt.phase === 'transfer')
          const assessments = transfers.map((attempt) => ({
            attempt,
            assessment: assessTransfer(
              attempt,
              evidenceContract(lessonsById.get(attempt.lessonId))
            )
          }))
          return (
            <article key={id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
              <h2 className="text-lg font-bold">{CAPABILITY_LABELS[id]}</h2>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div><dt className="text-xs text-zinc-400">Attempts</dt><dd className="mt-1 text-2xl font-black">{totalAttempts}</dd></div>
                <div><dt className="text-xs text-zinc-400">Transfer gần đây</dt><dd className="mt-1 text-2xl font-black">{transfers.length}</dd></div>
                <div><dt className="text-xs text-zinc-400">Transfer đạt gần đây</dt><dd className="mt-1 text-2xl font-black">{assessments.filter(({ assessment }) => assessment.qualifies).length}</dd></div>
              </dl>
              {assessments.length > 0 && (
                <ul aria-label={`Chi tiết transfer ${CAPABILITY_LABELS[id]}`} className="mt-5 space-y-3 border-t border-zinc-800 pt-4">
                  {assessments.slice(-3).reverse().map(({ attempt, assessment }) => {
                    const isSpoken = attempt.wordCount === null || lessonsById.get(attempt.lessonId)?.performanceTask?.mode === 'spoken'
                    return (
                      <li key={attempt.attemptId} className="rounded-xl bg-zinc-950/60 p-3 text-sm">
                        <div className="flex items-center justify-between gap-3">
                          <span className={assessment.qualifies ? 'font-bold text-green-300' : 'font-bold text-amber-300'}>{assessment.qualifies ? 'Đạt chuẩn độc lập' : 'Chưa đạt'}</span>
                          <span className="text-zinc-400">{attempt.durationSeconds}s{attempt.wordCount === null ? '' : ` · ${attempt.wordCount} từ`}</span>
                        </div>
                        {!assessment.qualifies && (
                          <p className="mt-2 text-zinc-400">
                            {assessment.reasons.map((reason) => formatTransferReason(reason, isSpoken)).join(' · ')}
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </article>
          )
        })}
      </div>
      <details className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
        <summary className="cursor-pointer font-bold">Giải thích nhanh các bước luyện tập (Glossary)</summary>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="font-bold text-purple-300">Lượt đầu (Baseline)</dt><dd className="text-zinc-400">Lượt tự thử sức trước khi xem hướng dẫn hoặc câu mẫu.</dd></div>
          <div><dt className="font-bold text-purple-300">Làm lại (Retry)</dt><dd className="text-zinc-400">Lượt sửa có trọng tâm sau khi tự kiểm tra theo tiêu chí.</dd></div>
          <div><dt className="font-bold text-purple-300">Tình huống mới (Transfer)</dt><dd className="text-zinc-400">Áp dụng cùng kỹ năng vào một tình huống thực tế khác.</dd></div>
          <div><dt className="font-bold text-purple-300">Đạt chuẩn độc lập</dt><dd className="text-zinc-400">Hoàn thành tình huống mới đủ ý, đúng thời lượng/độ dài và không cần dịch hay xem mẫu.</dd></div>
          <div><dt className="font-bold text-purple-300">Ôn lại (Review)</dt><dd className="text-zinc-400">Lượt kiểm tra lại theo lịch để giữ phản xạ lâu dài.</dd></div>
        </dl>
      </details>
    </section>
  )
}
