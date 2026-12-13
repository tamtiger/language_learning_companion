import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  BookOpenText,
  CalendarClock,
  Check,
  ChevronDown,
  Compass,
  FileText,
  Flag,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  MessageCircleQuestion,
  MessageSquareQuote,
  Network,
  Plus,
  RotateCcw,
  Search,
  Target,
  Timer,
  Trophy,
  UsersRound,
  Zap,
  type LucideIcon
} from 'lucide-react'
import type { CapabilityId, CanonicalLesson } from '../../content/schema'
import {
  buildTodayQueue,
  type LessonEntry,
  type LessonProgress,
  type TodayQueueItem
} from '../../domain/progress/progress'
import { estimateSessionMinutes, currentSession, sessionLabel, SESSION_COUNT } from '../../domain/learning/sessions'
import {
  buildDueSrsQueue,
  buildSrsCardCatalog,
  getCurrentWeekDays
} from '../../domain/progress/srs'
import { sumLastDays, sumThisWeek } from '../../domain/progress/studyTime'
import { useAppStore } from '../../shared/hooks/useAppStore'
import { useNow } from '../../shared/hooks/useNow'
import { CAPABILITY_LABELS } from '../catalog/CatalogPage'
import { PhraseLookupPanel } from '../practice/coach/PhraseLookupPanel'
import { CustomDeckModal } from '../practice/deck/CustomDeckModal'
import { PlacementAndTestOutModal } from '../practice/placement/PlacementAndTestOutModal'
import { QuickGuidePanel } from './QuickGuidePanel'

export interface TodayPageProps {
  onStartLesson: (lessonId: string, entry?: LessonEntry) => void
  onStartQuickPractice?: (lessonId: string) => void
  onStartSrsReview?: () => void
  onStartFluencyDrill?: (lessonId?: string) => void
  onStartCustomMaterial?: () => void
  onStartInterviewMock?: () => void
  onOpenSettings?: () => void
}

function entryFor(kind: TodayQueueItem['kind']): LessonEntry | undefined {
  return kind === 'review' ? 'review' : kind === 'resume' ? 'continue' : undefined
}

const KIND_LABEL = {
  review: 'Đến hạn ôn lại',
  resume: 'Tiếp tục',
  baseline: 'Lượt thử đầu tiên',
  new: 'Bài tiếp theo'
}

const PRIMARY_ACTION_LABEL = {
  review: 'Ôn lại ngay',
  resume: 'Tiếp tục bài đang dở',
  baseline: 'Bắt đầu lượt thử',
  new: 'Mở bài'
}

interface WorkIntent {
  capabilityId: CapabilityId
  label: string
  icon: LucideIcon
  iconClassName: string
}

const WORK_INTENTS: WorkIntent[] = [
  {
    capabilityId: 'international-meetings',
    label: 'Luyện standup hoặc meeting',
    icon: UsersRound,
    iconClassName: 'bg-cyan-500/15 text-cyan-300'
  },
  {
    capabilityId: 'workplace-communication',
    label: 'Viết cập nhật hoặc hỏi làm rõ',
    icon: MessageCircleQuestion,
    iconClassName: 'bg-emerald-500/15 text-emerald-300'
  },
  {
    capabilityId: 'technical-reading',
    label: 'Đọc docs hoặc logs',
    icon: BookOpenText,
    iconClassName: 'bg-amber-500/15 text-amber-300'
  },
  {
    capabilityId: 'technical-explanation',
    label: 'Giải thích thiết kế kỹ thuật',
    icon: Network,
    iconClassName: 'bg-sky-500/15 text-sky-300'
  },
  {
    capabilityId: 'international-interview',
    label: 'Chuẩn bị phỏng vấn',
    icon: GraduationCap,
    iconClassName: 'bg-rose-500/15 text-rose-300'
  },
  {
    capabilityId: 'technology-learning',
    label: 'Học công nghệ mới bằng tiếng Anh',
    icon: BookOpenText,
    iconClassName: 'bg-lime-500/15 text-lime-300'
  }
]

interface WorkIntentCandidate {
  intent: WorkIntent
  lesson: CanonicalLesson
  kind: TodayQueueItem['kind'] | 'repeat'
}

interface MissionStage {
  label: string
  complete: boolean
}

interface MissionState {
  /** Where the learner is in the three sessions and how long that session takes. */
  commitment: string
  stages: MissionStage[]
  completed: number
  nextLabel: string
  destination: string
}

function buildMissionState(
  kind: TodayQueueItem['kind'],
  progress: LessonProgress | undefined,
  lesson: CanonicalLesson
): MissionState {
  const minutes = estimateSessionMinutes(lesson).map((value) => Math.ceil(value))
  if (kind === 'review') {
    return {
      commitment: `Ôn lại · khoảng ${minutes[2]} phút`,
      stages: [{ label: 'Ôn lại', complete: false }],
      completed: 0,
      nextLabel: 'Ôn lại',
      destination: 'Cập nhật lịch ôn tiếp theo từ kết quả thật.'
    }
  }

  const baselineComplete = Boolean(progress?.activePhase) || progress?.transferCompleted === true
  const retryComplete = progress?.activePhase === 'transfer' || progress?.transferCompleted === true
  const stages = [
    { label: 'Thử sức', complete: baselineComplete },
    { label: 'Luyện & sửa', complete: retryComplete },
    { label: 'Vận dụng mới', complete: progress?.transferCompleted ?? false }
  ]

  const session = currentSession(progress) ?? 1
  return {
    commitment: `Phiên ${session}/${SESSION_COUNT} · ${sessionLabel(session)} · khoảng ${minutes[session - 1]} phút`,
    stages,
    completed: stages.filter((stage) => stage.complete).length,
    nextLabel: stages.find((stage) => !stage.complete)?.label ?? 'Hoàn tất',
    destination: 'Hoàn tất Vận dụng mới để mở lịch ôn đúng lúc.'
  }
}

function buildWorkIntentCandidates(
  lessons: CanonicalLesson[],
  queue: TodayQueueItem[]
): WorkIntentCandidate[] {
  return WORK_INTENTS.flatMap((intent) => {
    const queueItem = queue.find((item) => item.capabilityId === intent.capabilityId)
    const lesson = queueItem
      ? lessons.find((candidate) => candidate.lessonId === queueItem.lessonId)
      : lessons.find((candidate) =>
          candidate.performanceTask && candidate.capabilities.includes(intent.capabilityId)
        )

    return lesson ? [{ intent, lesson, kind: queueItem?.kind ?? 'repeat' }] : []
  })
}

export function TodayPage({ onStartLesson, onStartQuickPractice, onStartSrsReview, onStartFluencyDrill, onStartCustomMaterial, onStartInterviewMock, onOpenSettings }: TodayPageProps) {
  const lessons = useAppStore((state) => state.lessons)
  const lessonProgress = useAppStore((state) => state.lessonProgress)
  const srsProgress = useAppStore((state) => state.srsProgress)
  const savedCardIds = useAppStore((state) => state.savedCardIds)
  const customDecks = useAppStore((state) => state.customDecks)
  const dailyStreak = useAppStore((state) => state.dailyStreak)
  const studyLog = useAppStore((state) => state.studyLog)
  const currentCefrLevel = useAppStore((state) => state.currentCefrLevel)
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const startLessonRepeat = useAppStore((state) => state.startLessonRepeat)
  const now = useNow()
  const [pendingRepeatId, setPendingRepeatId] = useState<string | null>(null)
  const [showDeckModal, setShowDeckModal] = useState(false)
  const [showLookupModal, setShowLookupModal] = useState(false)
  const [showPlacementModal, setShowPlacementModal] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const confirmRepeatRef = useRef<HTMLButtonElement>(null)
  const pendingRepeat = lessons.find((lesson) => lesson.lessonId === pendingRepeatId)
  useEffect(() => {
    if (pendingRepeatId) confirmRepeatRef.current?.focus()
  }, [pendingRepeatId])
  const scopedLessons = lessons.filter((lesson) => {
    const progress = lessonProgress[lesson.lessonId]
    const activeOrScheduled = progress?.status === 'in-progress' || Boolean(progress?.nextReviewAt)
    if (activeOrScheduled) return true
    if (learnerPreferences.preferredTrack === 'core-80-20') {
      return (lesson.track ?? 'software-engineer') === 'core-80-20'
    }
    return (lesson.track ?? 'software-engineer') === 'software-engineer'
  })
  const queue = buildTodayQueue(scopedLessons.map((lesson) => ({
    lessonId: lesson.lessonId,
    capabilityId: lesson.capabilities[0],
    hasPerformanceTask: lesson.performanceTask !== undefined,
    interleave: lesson.reviewPolicy.interleave,
    cefrLevel: lesson.cefrLevel
  })), lessonProgress, now)
  // Knowledge-only lessons (pronunciation) are reached from the catalog, never as the mission of the day.
  const actionable = queue.filter((item) =>
    scopedLessons.find((lesson) => lesson.lessonId === item.lessonId)?.performanceTask
  )
  const next = actionable[0]
  const nextLesson = scopedLessons.find((lesson) => lesson.lessonId === next?.lessonId)
  const quickSpokenLesson = actionable
    .map((item) => scopedLessons.find((candidate) => candidate.lessonId === item.lessonId))
    .find((candidate) => candidate?.performanceTask?.mode === 'spoken' && Boolean(candidate.performanceTask.learningLoop))
    ?? scopedLessons.find((candidate) => candidate.performanceTask?.mode === 'spoken' && Boolean(candidate.performanceTask.learningLoop))
  const workIntentCandidates = buildWorkIntentCandidates(scopedLessons, actionable)
  const mission = next && nextLesson
    ? buildMissionState(next.kind, lessonProgress[next.lessonId], nextLesson)
    : null

  const srsCatalog = buildSrsCardCatalog(lessons, customDecks)
  const srsQueue = buildDueSrsQueue(srsCatalog, savedCardIds, srsProgress, now, 10)
  const weekDays = getCurrentWeekDays(dailyStreak, now)

  return (
    <section aria-labelledby="today-title" className="space-y-8 sm:space-y-10">
      <div className="border-b border-zinc-800 pb-6 sm:pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase text-cyan-300">Chọn thời lượng phù hợp · đúng việc bạn sắp làm</p>
            <h1 id="today-title" className="mt-2 max-w-3xl text-3xl font-black sm:text-4xl">Luyện việc thật hôm nay</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-expanded={showGuide}
              onClick={() => setShowGuide((open) => !open)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${showGuide
                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                : 'border-zinc-700 bg-zinc-900/70 text-zinc-200 hover:border-cyan-400 hover:text-cyan-100'}`}
            >
              <HelpCircle aria-hidden="true" className="h-4 w-4" />
              ? Cách học
            </button>
            <div aria-label="Chuỗi ngày học trong tuần" className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Flame aria-hidden="true" className="h-4 w-4" />{dailyStreak.currentDays} ngày liên tiếp
                </span>
                <span className="text-zinc-400">Ôn thẻ / bài</span>
              </div>
              <ul className="mt-2 flex gap-1.5">
                {weekDays.map((day) => (
                  <li
                    key={day.date}
                    className={`grid h-7 w-7 place-items-center rounded-md border text-xs font-bold ${day.active
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : day.isToday
                        ? 'border-cyan-400/60 text-cyan-200'
                        : 'border-zinc-800 text-zinc-400'}`}
                  >
                    {day.label}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-zinc-300" data-testid="study-minutes">
                Học thật: tuần này {sumThisWeek(studyLog, now)} phút / 7 ngày gần nhất {sumLastDays(studyLog, now, 7)} phút
              </p>
            </div>
          </div>
        </div>
        <p className="mt-2 max-w-2xl text-zinc-300">Chỉ rảnh vài phút thì ôn thẻ SRS hoặc vào phiên nhanh cụm câu; có 10–15 phút thì hoàn tất tình huống thực tế.</p>

        {showGuide && (
          <div className="mt-5">
            <QuickGuidePanel
              onClose={() => setShowGuide(false)}
              onOpenPlacement={() => {
                setShowGuide(false)
                setShowPlacementModal(true)
              }}
              onStartSrsReview={onStartSrsReview}
              onStartCustomMaterial={onStartCustomMaterial}
              onOpenSettings={onOpenSettings}
            />
          </div>
        )}

        {showDeckModal && (
          <div className="mt-5">
            <CustomDeckModal onClose={() => setShowDeckModal(false)} />
          </div>
        )}

        {showLookupModal && (
          <div className="mt-5">
            <PhraseLookupPanel onClose={() => setShowLookupModal(false)} />
          </div>
        )}

        {showPlacementModal && (
          <div className="mt-5">
            <PlacementAndTestOutModal
              onClose={() => setShowPlacementModal(false)}
              onStartLesson={(lessonId) => {
                setShowPlacementModal(false)
                onStartLesson(lessonId)
              }}
            />
          </div>
        )}

        {(currentCefrLevel || learnerPreferences.testedOutLevels.length > 0) && (
          <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100">
            <span>Mục tiêu i+1: {currentCefrLevel ?? 'B1'}</span>
            {learnerPreferences.testedOutLevels.length > 0 && (
              <span>· Đã vượt cấp: {learnerPreferences.testedOutLevels.join(', ')}</span>
            )}
          </p>
        )}

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(19rem,0.9fr)] lg:items-stretch sm:mt-6">
          {nextLesson && next && mission ? (
            <div className="flex flex-col overflow-hidden rounded-lg border border-cyan-500/35 bg-zinc-900/75">
              <div className="border-b border-zinc-800 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase text-cyan-300">Tình huống đầy đủ 10–15 phút</p>
                    <h2 className="mt-1 flex items-center gap-2 text-sm font-black uppercase text-cyan-200">
                      <Flag aria-hidden="true" className="h-4 w-4" />
                      Nhiệm vụ hôm nay
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300">
                    <CalendarClock aria-hidden="true" className="h-4 w-4" />
                    {KIND_LABEL[next.kind]}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                  <div className="min-w-0">
                    {next.capabilityId && (
                      <p className="text-xs font-bold uppercase text-zinc-400">{CAPABILITY_LABELS[next.capabilityId]}</p>
                    )}
                    <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">{nextLesson.title}</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">{nextLesson.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartLesson(nextLesson.lessonId, entryFor(next.kind))}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 font-black text-zinc-950 hover:bg-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {PRIMARY_ACTION_LABEL[next.kind]} <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-auto grid gap-4 bg-zinc-950/45 p-4 sm:p-5 sm:grid-cols-[minmax(0,1fr)_minmax(13rem,0.55fr)] sm:items-center">
                <div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-zinc-200">Tiến trình nhiệm vụ</span>
                    <span className="font-black tabular-nums text-cyan-200">{mission.completed}/{mission.stages.length} chặng</span>
                  </div>
                  <progress
                    aria-label="Tiến trình nhiệm vụ"
                    value={mission.completed}
                    max={mission.stages.length}
                    className="mt-2 h-2 w-full accent-cyan-400"
                  />
                  <ol className={`mt-3 grid gap-2 ${mission.stages.length === 1 ? '' : 'grid-cols-3'}`}>
                    {mission.stages.map((stage, index) => {
                      const current = !stage.complete && mission.stages.slice(0, index).every((item) => item.complete)
                      return (
                        <li
                          key={stage.label}
                          aria-current={current ? 'step' : undefined}
                          className={`flex min-w-0 items-center gap-2 text-xs font-bold sm:text-sm ${stage.complete ? 'text-emerald-300' : current ? 'text-white' : 'text-zinc-400'}`}
                        >
                          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${stage.complete ? 'border-emerald-400 bg-emerald-400/15' : current ? 'border-cyan-300 bg-cyan-300/10 text-cyan-200' : 'border-zinc-700'}`}>
                            {stage.complete ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : index + 1}
                          </span>
                          <span className="leading-tight">{stage.label}</span>
                        </li>
                      )
                    })}
                  </ol>
                  <p className="mt-3 text-sm font-semibold text-white">Tiếp theo: {mission.nextLabel}</p>
                  <p className="mt-1 text-sm text-zinc-300">{mission.commitment}</p>
                </div>

                <div className="flex items-start gap-3 border-t border-zinc-800 pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-400/15 text-amber-300">
                    <Target className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-black uppercase text-amber-300">Đích đến</p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-300">{mission.destination}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-100">
              <Trophy aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <h2 className="font-black">Nhiệm vụ hôm nay đã hoàn tất</h2>
                <p className="mt-1 text-sm text-emerald-200">Bạn vẫn có thể chọn một tình huống bên dưới để luyện lại.</p>
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-3 rounded-lg border border-purple-500/35 bg-zinc-900/60 p-4 sm:p-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amber-300">
                <Zap aria-hidden="true" className="h-4 w-4" />
                Ít thời gian · Nhớ sâu & phản xạ
              </p>
              <h2 className="mt-1 text-lg font-black text-white sm:text-xl">Phiên nhanh 3–5 phút</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                {srsQueue.usingSuggestedFallback
                  ? `Có ${srsQueue.dueCards.length} cụm gợi ý sẵn sàng ôn active recall trong 3 phút.`
                  : `Có ${srsQueue.dueCards.length} thẻ đến hạn ôn (${srsQueue.totalSaved} thẻ đã lưu).`}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onStartSrsReview?.()}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3.5 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
                >
                  <Layers aria-hidden="true" className="h-4 w-4" />{srsQueue.usingSuggestedFallback ? `Thử ôn thẻ gợi ý (${srsQueue.dueCards.length})` : `Ôn thẻ SRS (${srsQueue.dueCards.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeckModal((open) => !open)}
                  className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-zinc-700 px-3 py-2.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />Bộ thẻ
                </button>
              </div>

              {quickSpokenLesson && (
                <button
                  type="button"
                  onClick={() => (onStartQuickPractice ?? onStartLesson)(quickSpokenLesson.lessonId)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
                >
                  Bắt đầu phiên nhanh ({quickSpokenLesson.title}) <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onStartFluencyDrill?.(quickSpokenLesson?.lessonId)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-400/25"
                >
                  <Timer aria-hidden="true" className="h-4 w-4 shrink-0" />
                  Phản xạ 60–45–30s
                </button>
                <button
                  type="button"
                  onClick={() => setShowLookupModal((open) => !open)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
                >
                  <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
                  Tra cứu 1–4 từ
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowPlacementModal((open) => !open)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
                >
                  <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
                  Định vị / Vượt cấp
                </button>
                <button
                  type="button"
                  onClick={() => onStartCustomMaterial?.()}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                  Học từ tài liệu của bạn
                </button>
                <button
                  type="button"
                  onClick={() => onStartInterviewMock?.()}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
                >
                  <Timer aria-hidden="true" className="h-4 w-4 shrink-0" />
                  Mock T7 (bấm giờ + rubric)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div aria-labelledby="work-intent-title">
        <div>
          <p className="text-sm font-bold text-cyan-300">Đường tắt theo công việc</p>
          <h2 id="work-intent-title" className="mt-1 text-2xl font-bold">Bạn cần luyện việc gì ngay?</h2>
        </div>

        <ul aria-label="Việc bạn cần luyện" className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 lg:grid-cols-3">
          {workIntentCandidates.map(({ intent, lesson, kind }) => {
            const Icon = intent.icon
            const task = lesson.performanceTask
            const hasSpokenSupport = task?.mode === 'spoken' && Boolean(task.learningLoop)
            const status = kind === 'repeat' ? 'Luyện lại' : KIND_LABEL[kind]

            return (
              <li key={intent.capabilityId}>
                <button
                  type="button"
                  onClick={() => {
                    if (kind === 'repeat') {
                      setPendingRepeatId(lesson.lessonId)
                      return
                    }
                    onStartLesson(lesson.lessonId, entryFor(kind))
                  }}
                  className="group flex min-h-36 w-full flex-col rounded-lg border border-zinc-800 bg-zinc-900/35 p-4 text-left hover:border-cyan-500/60 hover:bg-zinc-900/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <span className="flex w-full items-start gap-3">
                    <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${intent.iconClassName}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1 font-bold leading-snug text-zinc-100">{intent.label}</span>
                    <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-cyan-300" />
                  </span>
                  <span className="mt-3 block text-sm leading-snug text-zinc-400">{lesson.title}</span>
                  <span className="mt-auto flex flex-wrap gap-2 pt-3 text-xs font-semibold">
                    <span className="text-purple-300">{status}</span>
                    {hasSpokenSupport ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-cyan-200"><MessageSquareQuote aria-hidden="true" className="h-3.5 w-3.5" />Sentence chunks</span>
                        <span className="inline-flex items-center gap-1 text-amber-200"><AudioLines aria-hidden="true" className="h-3.5 w-3.5" />Luyện phát âm</span>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-200"><BookOpenText aria-hidden="true" className="h-3.5 w-3.5" />Viết đầu ra công việc</span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {pendingRepeat && (
          <div role="alertdialog" aria-labelledby="repeat-confirm-title" aria-describedby="repeat-confirm-body" className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
            <h3 id="repeat-confirm-title" className="font-bold text-amber-100">Xác nhận luyện lại: {pendingRepeat.title}</h3>
            <p id="repeat-confirm-body" className="mt-2 text-sm text-amber-100">
              Luyện lại sẽ xóa tiến độ vòng hiện tại (các phần và bài tập đã đúng). Lịch sử luyện tập và lịch ôn vẫn được giữ.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                ref={confirmRepeatRef}
                type="button"
                onClick={() => {
                  startLessonRepeat(pendingRepeat.lessonId)
                  setPendingRepeatId(null)
                  onStartLesson(pendingRepeat.lessonId, 'continue')
                }}
                className="rounded-lg bg-amber-400 px-4 py-2 font-bold text-zinc-950"
              >
                Xác nhận luyện lại
              </button>
              <button type="button" onClick={() => setPendingRepeatId(null)} className="rounded-lg border border-zinc-700 px-4 py-2">Hủy</button>
            </div>
          </div>
        )}
      </div>

      {actionable.length > 1 && (
        <details className="group border-t border-zinc-800 pt-6">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 font-bold text-zinc-300 hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
            <span className="flex items-center gap-2"><RotateCcw aria-hidden="true" className="h-5 w-5 text-zinc-400" />{Math.min(actionable.length - 1, 6)} bài khác trong lịch luyện</span>
            <ChevronDown aria-hidden="true" className="h-5 w-5 transition-transform group-open:rotate-180" />
          </summary>
          <ol className="mt-4 grid gap-3 md:grid-cols-2">
            {actionable.slice(1, 7).map((item) => {
              const lesson = lessons.find((candidate) => candidate.lessonId === item.lessonId)
              if (!lesson) return null
              return (
                <li key={`${item.lessonId}:${item.kind}`}>
                  <button type="button" onClick={() => onStartLesson(item.lessonId, entryFor(item.kind))} className="min-h-20 w-full rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 text-left hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400">
                    <span className="text-xs font-bold text-purple-300">{KIND_LABEL[item.kind]}</span>
                    <span className="mt-1 block font-semibold">{lesson.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </details>
      )}
    </section>
  )
}
