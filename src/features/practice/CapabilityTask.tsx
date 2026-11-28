import { useEffect, useRef, useState } from 'react'
import { Ear, Mic2, RefreshCw } from 'lucide-react'
import type {
  CanonicalLesson,
  CanonicalPerformanceTaskV3,
  CanonicalPracticeContext
} from '../../content/schema'
import {
  advancePhase,
  type CapabilityPhase,
  type CapabilitySession
} from '../../domain/learning/flow'
import {
  assessTransfer,
  type AttemptProcessEvidence,
  type AttemptEvidence,
  type IndependenceEvidence,
  type LessonProgress,
  type RubricState,
  type TransferAssessment,
  type TransferReason
} from '../../domain/progress/progress'
import {
  countLanguageUnits,
  formatLanguageUnitCount,
  getLanguageProfile
} from '../../domain/language/language_config'
import { useAppStore } from '../../shared/hooks/use_app_store'
import { SectionRenderer } from '../lesson/SectionRenderer'
import { AiCoachPanel } from './AiCoachPanel'
import { SpokenResponse, type SpokenAttemptSnapshot } from './SpokenResponse'
import { InteractionPractice } from './InteractionPractice'
import {
  LearningLoopPractice,
  LearningLoopProgress,
  type LearningLoopSummary
} from './LearningLoopPractice'
import { ListenBackChecklist } from './ListenBackChecklist'
import { ReadingLadderPractice } from './ReadingLadderPractice'

const DEFAULT_INDEPENDENCE: IndependenceEvidence = {
  usedVietnamese: false,
  usedTranslation: false,
  usedModelAnswer: false,
  hintCount: 0,
  preparationSeconds: 0
}

interface WrittenAttemptSnapshot {
  kind: 'written'
  text: string
  durationSeconds: number
  wordCount: number
  audioUrl: null
}

type SessionAttemptSnapshot = WrittenAttemptSnapshot | SpokenAttemptSnapshot
type CompletionKind = 'transfer' | 'review' | 'existing'

const TRANSFER_REASON_LABELS: Record<TransferReason, string> = {
  incomplete: 'lượt transfer chưa hoàn chỉnh',
  'lesson-mismatch': 'evidence không thuộc đúng lesson',
  'task-mismatch': 'evidence không thuộc đúng task',
  'capability-mismatch': 'evidence không thuộc đúng capability',
  'rubric-mismatch': 'rubric evidence không khớp task',
  'rubric-not-rated': 'rubric chưa được đánh giá đủ',
  'rubric-gap': 'còn tiêu chí chưa đạt',
  'used-vietnamese': 'đã dùng tiếng Việt',
  'used-translation': 'đã dùng công cụ dịch',
  'used-model-answer': 'đã dùng model answer',
  'too-many-hints': 'vượt số gợi ý',
  'preparation-overtime': 'vượt thời gian chuẩn bị',
  'too-short': 'bài viết ngắn hơn yêu cầu',
  'too-long': 'output dài hơn yêu cầu',
  overtime: 'vượt thời gian',
  'listen-back-missing': 'chưa nghe lại và hoàn tất listener checklist',
  'interaction-incomplete': 'chưa hoàn thành đủ lượt clarification/repair'
}

function formatCompletionReason(reason: TransferReason, mode: CanonicalPerformanceTaskV3['mode']): string {
  if (reason === 'too-short') {
    return mode === 'spoken' ? 'thời lượng nói ngắn hơn yêu cầu' : 'bài viết ngắn hơn yêu cầu'
  }
  return TRANSFER_REASON_LABELS[reason]
}

const MODE_LABELS: Record<CanonicalPerformanceTaskV3['mode'], string> = {
  spoken: 'Nhiệm vụ nói',
  written: 'Nhiệm vụ viết'
}

const PHASE_LABELS: Record<CapabilityPhase, string> = {
  baseline: 'Lượt đầu',
  input: 'Học có hướng dẫn',
  'auto-check': 'Kiểm tra hiểu bài',
  performance: 'Lượt chính',
  interaction: 'Tương tác',
  'self-feedback': 'Tự đánh giá',
  retry: 'Làm lại có trọng tâm',
  transfer: 'Tình huống mới',
  review: 'Ôn lại theo lịch',
  completed: 'Đã hoàn thành'
}

const PHASE_DESCRIPTIONS: Record<CapabilityPhase, string> = {
  baseline: 'Tự làm trước khi xem hướng dẫn hoặc bài mẫu.',
  input: 'Đọc hoặc nghe đầu vào, rồi hoàn thành phần luyện tập.',
  'auto-check': 'Kiểm tra các dữ kiện cần hiểu trước lượt chính.',
  performance: 'Tạo một câu trả lời mới cho nhiệm vụ.',
  interaction: 'Xử lý câu hỏi hoặc hiểu nhầm từ lượt nói.',
  'self-feedback': 'Đối chiếu bài làm và chấm từng tiêu chí.',
  retry: 'Diễn đạt lại, tập trung vào tiêu chí cần sửa.',
  transfer: 'Áp dụng cùng kỹ năng với dữ kiện chưa gặp.',
  review: 'Nhớ và áp dụng lại kỹ năng với dữ kiện mới.',
  completed: 'Nhiệm vụ đã được ghi nhận.'
}

function initialSession(progress: LessonProgress | undefined, now = Date.now()): CapabilitySession {
  const completed: CapabilitySession = {
    phase: 'completed', baselineAttempted: true, rubricRated: true, transferCompleted: true
  }
  if (progress?.status !== 'in-progress'
    && progress?.nextReviewAt
    && new Date(progress.nextReviewAt).getTime() <= now) {
    return { ...completed, phase: 'review' }
  }
  if (progress?.status === 'completed') return completed
  switch (progress?.activePhase) {
    case 'input':
      return { phase: 'input', baselineAttempted: true, rubricRated: false, transferCompleted: false }
    case 'performance':
      return { phase: 'performance', baselineAttempted: true, rubricRated: false, transferCompleted: false }
    case 'retry':
      return { phase: 'retry', baselineAttempted: true, rubricRated: true, transferCompleted: false }
    case 'transfer':
      return { phase: 'transfer', baselineAttempted: true, rubricRated: true, transferCompleted: false }
    default:
      return { phase: 'baseline', baselineAttempted: false, rubricRated: false, transferCompleted: false }
  }
}

function RubricEditor({ task, answers, setAnswers }: {
  task: CanonicalPerformanceTaskV3
  answers: Record<string, RubricState>
  setAnswers: (answers: Record<string, RubricState>) => void
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-base font-bold">Tự đánh giá theo tiêu chí</legend>
      {task.rubric.map((item) => (
        <div key={item.id} className="rounded-xl border border-zinc-700 p-3.5">
          <p className="font-semibold">{item.label}</p>
          <p className="mt-1 text-sm text-zinc-400">{item.description}</p>
          <div className="mt-2.5 flex gap-2">
            {(['met', 'not-met'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={answers[item.id] === value}
                onClick={() => setAnswers({ ...answers, [item.id]: value })}
                className={`rounded-lg border px-3 py-1.5 text-sm font-bold ${answers[item.id] === value
                  ? value === 'met'
                    ? 'border-green-400 bg-green-500/20 text-green-300'
                    : 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-zinc-700'}`}
              >
                {value === 'met' ? 'Đạt' : 'Chưa đạt'}
              </button>
            ))}
          </div>
        </div>
      ))}
    </fieldset>
  )
}

function IndependenceEditor({ value, onChange }: {
  value: IndependenceEvidence
  onChange: (value: IndependenceEvidence) => void
}) {
  const options: Array<{ key: 'usedVietnamese' | 'usedTranslation' | 'usedModelAnswer'; label: string }> = [
    { key: 'usedVietnamese', label: 'Tôi đã dùng tiếng Việt để chuẩn bị' },
    { key: 'usedTranslation', label: 'Tôi đã dùng công cụ dịch' },
    { key: 'usedModelAnswer', label: 'Tôi đã xem hoặc dùng model answer' }
  ]
  return (
    <fieldset className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
      <legend className="px-1 text-xs font-bold text-zinc-300">Khai báo hỗ trợ đã dùng (bỏ trống nếu tự làm độc lập)</legend>
      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-2">
        {options.map((option) => (
          <label key={option.key} className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300 sm:text-sm">
            <input
              type="checkbox"
              checked={value[option.key]}
              onChange={(event) => onChange({ ...value, [option.key]: event.target.checked })}
              className="h-4 w-4 accent-purple-500"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function LearnerOutput({ snapshot }: { snapshot: SessionAttemptSnapshot }) {
  return (
    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-300">Bài làm của bạn · chỉ lưu trong phiên này</p>
      {snapshot.kind === 'written' ? (
        <p className="mt-2 whitespace-pre-wrap leading-7 text-zinc-200">{snapshot.text}</p>
      ) : (
        <div className="mt-2 space-y-2">
          {snapshot.audioUrl ? (
            <audio className="w-full" controls src={snapshot.audioUrl} aria-label="Output nói của bạn" />
          ) : (
            <p className="text-zinc-300">Lượt nói timer-only: {snapshot.durationSeconds} giây.</p>
          )}
          {snapshot.transcript && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs">
              <p className="font-bold text-cyan-300">
                Bản chép STT trong phiên{snapshot.wordsPerMinute ? ` · ${snapshot.wordsPerMinute} từ/phút` : ''}:
              </p>
              <p className="mt-1 text-zinc-200">{snapshot.transcript}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function PracticeContextPanel({ lessonId, context }: { lessonId: string; context: CanonicalPracticeContext }) {
  return (
    <section aria-label={context.title} className="space-y-3 rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-sky-300">Bộ dữ kiện công việc · chỉ dùng cho lượt này</p>
        <h3 className="mt-1 text-lg font-black">{context.title}</h3>
      </div>
      <div className="grid gap-3">
        {context.artifacts.map((artifact) => (
          <div key={artifact.id} className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5">
            <SectionRenderer lessonId={lessonId} section={artifact} headingLevel={4} />
          </div>
        ))}
      </div>
    </section>
  )
}

function OutputContractPanel({ task }: { task: CanonicalPerformanceTaskV3 }) {
  return (
    <section aria-label="Yêu cầu bài làm (Hợp đồng đầu ra)" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Yêu cầu đạt chuẩn</p>
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold text-emerald-100">
          {task.mode === 'written' ? (
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5">{task.outputContract.minWords}–{task.outputContract.maxWords} từ</span>
          ) : (
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5">Tối thiểu {task.outputContract.targetSeconds} giây</span>
          )}
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5">Tối đa {task.outputContract.timeLimitSeconds} giây</span>
        </div>
      </div>
      <ul className="mt-2 flex flex-wrap gap-1.5 text-xs text-zinc-300">
        {task.outputContract.requiredElements.map((element) => (
          <li key={element} className="rounded-md bg-zinc-900/80 px-2 py-1">• {element}</li>
        ))}
      </ul>
    </section>
  )
}

function attemptId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `attempt-${Date.now()}`
}

function PilotJourney({ phase }: { phase: CapabilityPhase }) {
  const activeIndex = phase === 'baseline' || phase === 'input'
    ? 0
    : phase === 'performance' || phase === 'interaction' || phase === 'self-feedback'
      ? 1
      : 2
  const stages = [
    { label: 'Understand', detail: 'Nghe và nhận biết', icon: Ear },
    { label: 'Retrieve', detail: 'Tự nói và tương tác', icon: Mic2 },
    { label: 'Repair', detail: 'Sửa, transfer, review', icon: RefreshCw }
  ]
  return (
    <nav aria-label="Tiến trình pilot" className="grid grid-cols-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
      {stages.map(({ label, detail, icon: Icon }, index) => (
        <div key={label} className={`min-w-0 border-r border-zinc-800 px-2 py-2.5 text-center last:border-r-0 sm:px-4 ${index === activeIndex ? 'bg-cyan-500/10 text-cyan-100' : index < activeIndex ? 'text-green-300' : 'text-zinc-400'}`}>
          <Icon aria-hidden="true" className="mx-auto h-4 w-4" />
          <span aria-current={index === activeIndex ? 'step' : undefined} className="mt-1 block truncate text-xs font-bold sm:text-sm">{label}</span>
          <span className="mt-0.5 hidden text-xs sm:block">{detail}</span>
        </div>
      ))}
    </nav>
  )
}

export function CapabilityTask({ lesson, task }: { lesson: CanonicalLesson; task: CanonicalPerformanceTaskV3 }) {
  const capabilityId = lesson.capabilities[0]
  if (!capabilityId) throw new Error(`Capability task lesson ${lesson.lessonId} must declare a capability`)
  const progress = useAppStore((state) => state.lessonProgress[lesson.lessonId])
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const languageProfile = getLanguageProfile(
    learnerPreferences.targetLanguage ?? lesson.targetLanguage,
    learnerPreferences.nativeLanguage ?? lesson.nativeLanguage
  )
  const recordAttempt = useAppStore((state) => state.recordCapabilityAttempt)
  const setActivePhase = useAppStore((state) => state.setActivePhase)
  const setActiveProcessEvidence = useAppStore((state) => state.setActiveProcessEvidence)
  const startLessonRepeat = useAppStore((state) => state.startLessonRepeat)
  const [session, setSession] = useState<CapabilitySession>(() => initialSession(progress))
  const [response, setResponse] = useState('')
  const [spokenSnapshot, setSpokenSnapshot] = useState<SpokenAttemptSnapshot | null>(null)
  const [learnerOutput, setLearnerOutput] = useState<SessionAttemptSnapshot | null>(null)
  const [rubric, setRubric] = useState<Record<string, RubricState>>({})
  const [retryFocusId, setRetryFocusId] = useState<string | null>(() => progress?.recentAttempts.at(-1)?.focusCriterionId ?? null)
  const [independence, setIndependence] = useState<IndependenceEvidence>(DEFAULT_INDEPENDENCE)
  const [completionAssessment, setCompletionAssessment] = useState<TransferAssessment | null>(null)
  const [completionKind, setCompletionKind] = useState<CompletionKind>('existing')
  const [inputPracticeReady, setInputPracticeReady] = useState(() => {
    if (task.mode === 'spoken' && task.learningLoop) return Boolean(progress?.activeProcessEvidence)
    if (task.mode === 'written' && task.readingLadder) return false
    return true
  })
  const [focusMainAttemptWhenReady, setFocusMainAttemptWhenReady] = useState(false)
  const [learningLoopSummary, setLearningLoopSummary] = useState<LearningLoopSummary | null>(null)
  const [readOnceClosedPhase, setReadOnceClosedPhase] = useState<CapabilitySession['phase'] | null>(null)
  const [processEvidence, setProcessEvidence] = useState<AttemptProcessEvidence | null>(
    () => progress?.activeProcessEvidence ?? null
  )
  const [listenedBack, setListenedBack] = useState(false)
  const [listenBackChecks, setListenBackChecks] = useState<boolean[]>([])
  const [cueToSpeechStartMs, setCueToSpeechStartMs] = useState<number | null>(null)
  const preparationStartedAt = useRef(Date.now())
  const outputStartedAt = useRef<number | null>(null)
  const learnerAudio = useRef<SpokenAttemptSnapshot | null>(null)
  const draftAudio = useRef<SpokenAttemptSnapshot | null>(null)
  const phase = session.phase
  const taskTitleRef = useRef<HTMLHeadingElement | null>(null)
  const mainAttemptButtonRef = useRef<HTMLButtonElement | null>(null)
  const writtenResponseRef = useRef<HTMLTextAreaElement | null>(null)
  const focusWrittenResponseWhenReady = useRef(false)
  const previousPhase = useRef(phase)
  const isPilot = lesson.workflowTags.includes('p0-pilot')
  const learningLoop = task.mode === 'spoken' ? task.learningLoop : undefined
  const listenBackChecklistComplete = learningLoop
    ? learningLoop.listenBackChecklist.length > 0
      && learningLoop.listenBackChecklist.every((_, index) => listenBackChecks[index] === true)
    : true
  const requiresPilotListenerCheck = isPilot && phase !== 'baseline'
  const requiredAutoCheckExerciseIds = lesson.sections.flatMap((section) => section.type === 'auto-check'
    ? section.exercises.map((exercise) => exercise.id)
    : [])
  const autoCheckComplete = requiredAutoCheckExerciseIds.every((exerciseId) =>
    progress?.completedExerciseIds.includes(exerciseId)
  )

  useEffect(() => {
    const phaseChanged = previousPhase.current !== phase
    previousPhase.current = phase
    if (phaseChanged) taskTitleRef.current?.focus()
  }, [phase])
  useEffect(() => {
    if (!inputPracticeReady || !focusMainAttemptWhenReady) return
    mainAttemptButtonRef.current?.focus()
    setFocusMainAttemptWhenReady(false)
  }, [focusMainAttemptWhenReady, inputPracticeReady])
  useEffect(() => {
    learnerAudio.current = learnerOutput?.kind === 'spoken' ? learnerOutput : null
    draftAudio.current = spokenSnapshot
  }, [learnerOutput, spokenSnapshot])
  useEffect(() => () => {
    learnerAudio.current?.release?.()
    if (draftAudio.current !== learnerAudio.current) draftAudio.current?.release?.()
  }, [])

  const allRated = task.rubric.every((item) => rubric[item.id] === 'met' || rubric[item.id] === 'not-met')
  const notMetCriterionIds = task.rubric.filter((item) => rubric[item.id] === 'not-met').map((item) => item.id)
  const selectedRetryFocusId = notMetCriterionIds.includes(retryFocusId ?? '') ? retryFocusId : null
  const canSubmitFeedback = allRated && (notMetCriterionIds.length === 0 || selectedRetryFocusId !== null)
  const retryFocus = task.rubric.find((item) => item.id === retryFocusId)
  const practiceContext = phase === 'baseline' ? task.practiceContexts?.baseline
    : phase === 'retry' ? task.practiceContexts?.retry
      : phase === 'transfer' ? task.practiceContexts?.transfer
        : phase === 'review' ? task.practiceContexts?.review : undefined
  const requiresReadOnce = task.mode === 'written' && !!task.readingLadder
    && !!practiceContext && (phase === 'baseline' || phase === 'retry' || phase === 'transfer' || phase === 'review')
  const readOnceReady = !requiresReadOnce || readOnceClosedPhase === phase
  useEffect(() => {
    if (!readOnceReady || !focusWrittenResponseWhenReady.current) return
    focusWrittenResponseWhenReady.current = false
    writtenResponseRef.current?.focus()
  }, [readOnceReady])
  const responseReady = task.mode === 'spoken'
    ? spokenSnapshot !== null && (
        !learningLoop
        || !spokenSnapshot.audioUrl
        || (listenedBack && (!requiresPilotListenerCheck || listenBackChecklistComplete))
      )
    : readOnceReady && response.trim().length > 0

  const startOutput = () => {
    if (outputStartedAt.current === null) {
      outputStartedAt.current = Date.now()
      setCueToSpeechStartMs(Math.max(0, Date.now() - preparationStartedAt.current))
    }
  }
  const resetListenBackEvidence = () => {
    setListenedBack(false)
    setListenBackChecks([])
  }
  const handleSpokenStarted = () => {
    resetListenBackEvidence()
    startOutput()
  }
  const handleSpokenReady = (snapshot: SpokenAttemptSnapshot | null) => {
    setSpokenSnapshot(snapshot)
    if (snapshot === null) resetListenBackEvidence()
  }
  const createSnapshot = (): SessionAttemptSnapshot | null => {
    if (task.mode === 'spoken') return spokenSnapshot
    if (!response.trim()) return null
    return {
      kind: 'written', text: response,
      durationSeconds: Math.max(1, Math.ceil((Date.now() - (outputStartedAt.current ?? Date.now())) / 1_000)),
      wordCount: countLanguageUnits(response, languageProfile.unitMode), audioUrl: null
    }
  }
  const measuredPreparationSeconds = () => Math.max(
    0, Math.floor(((outputStartedAt.current ?? Date.now()) - preparationStartedAt.current) / 1_000)
  )
  const saveAttempt = (
    attemptPhase: AttemptEvidence['phase'],
    snapshot: SessionAttemptSnapshot,
    ratings = rubric,
    focusCriterionId?: string | null
  ) => {
    const attempt: AttemptEvidence = {
      attemptId: attemptId(), lessonId: lesson.lessonId, taskId: task.id,
      capabilityId, phase: attemptPhase,
      attemptedAt: new Date().toISOString(), durationSeconds: snapshot.durationSeconds,
      wordCount: snapshot.wordCount,
      rubric: Object.fromEntries(task.rubric.map((item) => [item.id, ratings[item.id] ?? 'not-rated'])),
      ...(focusCriterionId ? { focusCriterionId } : {}),
      independence: { ...independence, preparationSeconds: measuredPreparationSeconds() },
      process: processEvidence ? {
        ...processEvidence,
        listenedBack,
        listenBackChecklistCompleted: Boolean(snapshot.audioUrl) && requiresPilotListenerCheck && listenBackChecklistComplete,
        cueToSpeechStartMs
      } : null,
      completed: true
    }
    recordAttempt(attempt, lesson.reviewPolicy.intervalDays)
    return attempt
  }
  const resetResponse = (releaseLearnerOutput = true) => {
    if (releaseLearnerOutput) {
      if (learnerOutput?.kind === 'spoken') learnerOutput.release?.()
      setLearnerOutput(null)
    }
    spokenSnapshot?.release?.()
    setSpokenSnapshot(null)
    setResponse('')
    setIndependence(DEFAULT_INDEPENDENCE)
    setListenedBack(false)
    setListenBackChecks([])
    setCueToSpeechStartMs(null)
    preparationStartedAt.current = Date.now()
    outputStartedAt.current = null
  }
  const beginRepeat = () => {
    resetResponse()
    startLessonRepeat(lesson.lessonId)
    setRubric({})
    setRetryFocusId(null)
    setCompletionAssessment(null)
    setCompletionKind('existing')
    setInputPracticeReady(!(
      (task.mode === 'spoken' && task.learningLoop)
      || (task.mode === 'written' && task.readingLadder)
    ))
    setFocusMainAttemptWhenReady(false)
    setLearningLoopSummary(null)
    setReadOnceClosedPhase(null)
    setProcessEvidence(null)
    setListenedBack(false)
    setListenBackChecks([])
    setSession({
      phase: 'baseline',
      baselineAttempted: false,
      rubricRated: false,
      transferCompleted: false
    })
  }

  if (phase === 'completed') {
    return (
      <section aria-labelledby="mission-complete-title" className="rounded-2xl border border-green-500/30 bg-green-500/10 p-8 text-center">
        <h2 ref={taskTitleRef} tabIndex={-1} id="mission-complete-title" className="text-2xl font-black">Mission hoàn thành</h2>
        <p className="mt-2 text-zinc-300">
          {completionKind === 'transfer'
            ? `Transfer evidence đã được lưu. Review tiếp theo được đưa vào Today theo lịch ${lesson.reviewPolicy.intervalDays.join('–')} ngày.`
            : completionKind === 'review'
              ? 'Review đã được lưu. Lịch ôn tiếp theo đã được cập nhật theo review policy của bài học.'
              : 'Mission này đã hoàn tất. Bạn có thể luyện lại để bắt đầu một vòng mới mà vẫn giữ lịch sử luyện tập.'}
        </p>
        {completionKind === 'transfer' && completionAssessment && (
          <p className={`mt-4 rounded-xl p-4 text-sm ${completionAssessment.qualifies ? 'bg-green-500/10 text-green-200' : 'bg-amber-500/10 text-amber-200'}`}>
            {completionAssessment.qualifies
              ? 'Transfer đạt chuẩn độc lập và yêu cầu bài làm.'
              : `Transfer đã lưu nhưng chưa đạt chuẩn độc lập: ${completionAssessment.reasons.map((reason) => formatCompletionReason(reason, task.mode)).join(', ')}.`}
          </p>
        )}
        <button type="button" onClick={beginRepeat} className="mt-5 rounded-xl border border-green-300 px-5 py-3 font-bold text-green-100">
          Luyện lại mission
        </button>
      </section>
    )
  }

  const prompt = phase === 'baseline' ? task.baselinePrompt
    : phase === 'performance' ? task.performancePrompt
      : phase === 'retry' ? task.retryPrompt
        : phase === 'review' ? task.reviewPrompt : task.transferPrompt

  const showContextPanel = Boolean(practiceContext && (!requiresReadOnce || !readOnceReady))

  const actionControls = (
    <div className="space-y-4">
      <p className="whitespace-pre-line text-base font-medium leading-7 text-zinc-100 sm:text-lg">{prompt}</p>
      {phase === 'retry' && learnerOutput && (
        <div className="grid gap-3 lg:grid-cols-2">
          <LearnerOutput snapshot={learnerOutput} />
          <div className="rounded-xl border border-zinc-700 bg-zinc-950 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-400">Câu mẫu để đối chiếu</p>
            <p className="mt-2 leading-7 text-zinc-300">{task.modelResponse}</p>
          </div>
        </div>
      )}
      {phase === 'retry' && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Ưu tiên retry</p>
          <p className="mt-1 font-semibold">{retryFocus?.label ?? 'Giữ toàn bộ tiêu chí đã đạt khi diễn đạt lại'}</p>
        </div>
      )}
      {task.mode === 'spoken' ? (
        <div className="space-y-3">
          <SpokenResponse
            key={`${lesson.lessonId}:${phase}`}
            expectedKeywords={task.outputContract.requiredElements}
            sttLocale={languageProfile.sttLocale}
            onStarted={handleSpokenStarted}
            onReady={handleSpokenReady}
            onListenedBack={() => setListenedBack(true)}
          />
          {task.learningLoop && requiresPilotListenerCheck && spokenSnapshot?.audioUrl && (
            <ListenBackChecklist items={task.learningLoop.listenBackChecklist} checked={listenBackChecks}
              playbackCompleted={listenedBack} onChange={setListenBackChecks} />
          )}
          {task.learningLoop && spokenSnapshot?.audioUrl && !listenedBack && (
            <p className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-200">Hãy nghe lại bản ghi ít nhất một lần trước khi tiếp tục.</p>
          )}
        </div>
      ) : (
        <div>
          <label className="block font-semibold">Bản nháp tiếng Anh
            <textarea ref={writtenResponseRef} value={response} onChange={(event) => {
              if (event.target.value.trim()) startOutput()
              setResponse(event.target.value)
            }} disabled={!readOnceReady} rows={5} className="mt-2 block w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3.5 font-normal leading-7 disabled:cursor-not-allowed disabled:opacity-40" />
          </label>
          <p className="mt-1.5 text-xs text-zinc-400">
            {formatLanguageUnitCount(countLanguageUnits(response, languageProfile.unitMode), languageProfile)} · Bản nháp chỉ ở phiên hiện tại và không được lưu ổ cứng.
          </p>
        </div>
      )}
      {(phase === 'retry' || phase === 'transfer' || phase === 'review') && <RubricEditor task={task} answers={rubric} setAnswers={setRubric} />}
      <div className="flex flex-wrap gap-3">
        {phase === 'baseline' && <button type="button" disabled={!responseReady} onClick={() => {
          const snapshot = createSnapshot(); if (!snapshot) return
          saveAttempt('baseline', snapshot, {})
          resetResponse()
          setSession((current) => advancePhase(current, 'SUBMIT_BASELINE'))
        }} className="rounded-xl bg-purple-700 px-5 py-2.5 font-bold disabled:opacity-40">Lưu baseline</button>}
        {phase === 'performance' && <button type="button" disabled={!responseReady} onClick={() => {
          const snapshot = createSnapshot(); if (!snapshot) return
          setLearnerOutput(snapshot)
          setSpokenSnapshot(null)
          setSession((current) => advancePhase(
            current,
            task.mode === 'spoken' && task.learningLoop ? 'OPEN_INTERACTION' : 'SUBMIT_PERFORMANCE'
          ))
        }} className="rounded-xl bg-purple-700 px-5 py-2.5 font-bold disabled:opacity-40">Đối chiếu rubric</button>}
        {phase === 'retry' && <button type="button" disabled={!responseReady || !allRated} onClick={() => {
          const snapshot = createSnapshot(); if (!snapshot) return
          saveAttempt('retry', snapshot, rubric, retryFocusId)
          setRubric({})
          resetResponse()
          setSession((current) => advancePhase(current, 'START_TRANSFER'))
        }} className="rounded-xl bg-purple-700 px-5 py-2.5 font-bold disabled:opacity-40">Sang transfer</button>}
        {phase === 'transfer' && <button type="button" disabled={!responseReady || !allRated} onClick={() => {
          const snapshot = createSnapshot(); if (!snapshot) return
          const attempt = saveAttempt('transfer', snapshot)
          const contract = task.mode === 'spoken'
            ? {
                expectedLessonId: lesson.lessonId,
                expectedTaskId: task.id,
                expectedCapabilityId: capabilityId,
                forbidVietnamese: task.independenceContract.noVietnamese,
                forbidTranslation: task.independenceContract.noTranslation,
                forbidModelAnswer: task.independenceContract.noModelAnswer,
                maxHints: task.independenceContract.maxHints,
                maxPreparationSeconds: task.independenceContract.preparationSeconds,
                requiredRubricIds: task.rubric.map((item) => item.id),
                timeLimitSeconds: task.outputContract.timeLimitSeconds,
                targetSeconds: task.outputContract.targetSeconds,
                requireListenBack: isPilot,
                requiredInteractionTurnIds: isPilot ? task.learningLoop?.interactionTurns.map((turn) => turn.id) : undefined
              }
            : {
                expectedLessonId: lesson.lessonId,
                expectedTaskId: task.id,
                expectedCapabilityId: capabilityId,
                forbidVietnamese: task.independenceContract.noVietnamese,
                forbidTranslation: task.independenceContract.noTranslation,
                forbidModelAnswer: task.independenceContract.noModelAnswer,
                maxHints: task.independenceContract.maxHints,
                maxPreparationSeconds: task.independenceContract.preparationSeconds,
                requiredRubricIds: task.rubric.map((item) => item.id),
                timeLimitSeconds: task.outputContract.timeLimitSeconds,
                minWords: task.outputContract.minWords,
                maxWords: task.outputContract.maxWords
              }
          setCompletionAssessment(assessTransfer(attempt, contract))
          setCompletionKind('transfer')
          resetResponse()
          setSession((current) => advancePhase(current, 'SUBMIT_TRANSFER'))
        }} className="rounded-xl bg-green-500 px-5 py-2.5 font-bold text-zinc-950 disabled:opacity-40">Hoàn thành transfer</button>}
        {phase === 'review' && <button type="button" disabled={!responseReady || !allRated} onClick={() => {
          const snapshot = createSnapshot(); if (!snapshot) return
          saveAttempt('review', snapshot)
          setCompletionKind('review')
          resetResponse()
          setSession((current) => advancePhase(current, 'SUBMIT_REVIEW'))
        }} className="rounded-xl bg-green-500 px-5 py-2.5 font-bold text-zinc-950 disabled:opacity-40">Lưu review</button>}
      </div>
      <IndependenceEditor value={independence} onChange={setIndependence} />
    </div>
  )

  return (
    <section aria-labelledby="task-title" className="space-y-4">
      {isPilot && <PilotJourney phase={phase} />}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 p-3.5 sm:p-4">
          <p id="task-phase-label" className="text-xs font-bold uppercase tracking-widest text-purple-300">
            {MODE_LABELS[task.mode]} · {PHASE_LABELS[phase]}
          </p>
          <h2 ref={taskTitleRef} tabIndex={-1} id="task-title" className="mt-1 text-xl font-black sm:text-2xl">{task.title}</h2>
          <p className="mt-1.5 text-sm text-zinc-300">{practiceContext?.brief ?? task.scenario}</p>
          <p className="mt-1 text-xs text-purple-100">{PHASE_DESCRIPTIONS[phase]}</p>
        </div>
        <OutputContractPanel task={task} />
      </div>

      {phase === 'input' ? (
        <div className="space-y-6">
          {task.mode === 'spoken' && task.learningLoop && !inputPracticeReady && (
            <LearningLoopPractice lessonId={lesson.lessonId} loop={task.learningLoop} onComplete={(process, summary) => {
              setProcessEvidence(process)
              setActiveProcessEvidence(lesson.lessonId, process)
              setLearningLoopSummary(summary)
              setFocusMainAttemptWhenReady(true)
              setInputPracticeReady(true)
            }} />
          )}
          {task.mode === 'spoken' && task.learningLoop && inputPracticeReady && (
            <LearningLoopProgress
              stage="ready"
              pronunciationStatus={learningLoopSummary?.pronunciationStatus
                ?? (processEvidence?.optedOut ? 'unavailable' : 'resumed')}
            />
          )}
          {lesson.sections.map((section) => (
            <div key={section.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 sm:p-5">
              <SectionRenderer lessonId={lesson.lessonId} section={section} headingLevel={3} />
            </div>
          ))}
          {task.mode === 'written' && task.readingLadder && !inputPracticeReady && (
            <ReadingLadderPractice lessonId={lesson.lessonId} ladder={task.readingLadder}
              onComplete={() => {
                setFocusMainAttemptWhenReady(true)
                setInputPracticeReady(true)
              }} />
          )}
          <button ref={mainAttemptButtonRef} type="button" onClick={() => {
            setSession((current) => advancePhase(current, 'COMPLETE_AUTO_CHECK'))
            setActivePhase(lesson.lessonId, 'performance')
            preparationStartedAt.current = Date.now()
          }} disabled={!inputPracticeReady || !autoCheckComplete} className="rounded-xl bg-purple-700 px-5 py-3 font-bold disabled:opacity-40">Bắt đầu lượt chính</button>
          {!autoCheckComplete && (
            <p role="status" className="text-sm text-amber-200">
              Hoàn tất auto-check trước khi bắt đầu lượt chính ({progress?.completedExerciseIds.filter((id) => requiredAutoCheckExerciseIds.includes(id)).length ?? 0}/{requiredAutoCheckExerciseIds.length}).
            </p>
          )}
        </div>
      ) : phase === 'interaction' && task.mode === 'spoken' && task.learningLoop && learnerOutput ? (
        <div className="space-y-5">
          <LearnerOutput snapshot={learnerOutput} />
          <InteractionPractice turns={task.learningLoop.interactionTurns} onComplete={(turnIds) => {
            setProcessEvidence((current) => current ? { ...current, interactionTurnIds: turnIds } : current)
            setSession((current) => advancePhase(current, 'OPEN_FEEDBACK'))
          }} />
        </div>
      ) : phase === 'self-feedback' && learnerOutput ? (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <LearnerOutput snapshot={learnerOutput} />
            <div className="rounded-xl border border-zinc-700 bg-zinc-950 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-400">Model response — chỉ mở sau attempt</p>
              <p className="mt-2 leading-7 text-zinc-300">{task.modelResponse}</p>
            </div>
          </div>
          <AiCoachPanel
            learnerText={learnerOutput.kind === 'written' ? learnerOutput.text : (learnerOutput.transcript ?? '')}
            mode={task.mode}
            scenario={task.scenario}
            prompt={task.performancePrompt}
            modelResponse={task.modelResponse}
            requiredElements={task.outputContract.requiredElements}
          />
          <RubricEditor task={task} answers={rubric} setAnswers={setRubric} />
          {allRated && notMetCriterionIds.length > 0 ? (
            <fieldset className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <legend className="px-1 text-sm font-bold text-amber-200">Chọn ưu tiên retry</legend>
              <p className="mb-3 text-sm text-zinc-300">Chọn một tiêu chí chưa đạt để tập trung sửa ở lượt kế tiếp.</p>
              <div className="grid gap-2">
                {task.rubric.filter((item) => notMetCriterionIds.includes(item.id)).map((item) => (
                  <label key={item.id} className="flex cursor-pointer items-center gap-3 text-sm">
                    <input type="radio" name="retry-focus" checked={selectedRetryFocusId === item.id}
                      onChange={() => setRetryFocusId(item.id)} className="h-4 w-4 accent-amber-400" />
                    {item.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : allRated ? (
            <p className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-200">Tất cả tiêu chí đã đạt. Retry để giữ chất lượng khi diễn đạt lại.</p>
          ) : null}
          <button type="button" disabled={!canSubmitFeedback} onClick={() => {
            saveAttempt('performance', learnerOutput, rubric, selectedRetryFocusId)
            setRubric({})
            resetResponse(false)
            setSession((current) => advancePhase(current, 'SUBMIT_RUBRIC'))
          }} className="rounded-xl bg-purple-700 px-5 py-3 font-bold disabled:opacity-40">Lưu self-feedback</button>
        </div>
      ) : (
        <div className="space-y-4">
          {requiresReadOnce && readOnceReady && (
            <p role="status" className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-sm text-cyan-100">
              Source đã ẩn. Hãy trích xuất và diễn đạt từ trí nhớ; reload chỉ dùng khi bạn cần bắt đầu lại phase.
            </p>
          )}
          {showContextPanel && practiceContext ? (
            requiresReadOnce && !readOnceReady ? (
              <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
                <div className="space-y-3">
                  <PracticeContextPanel lessonId={lesson.lessonId} context={practiceContext} />
                  <button type="button" onClick={() => {
                    focusWrittenResponseWhenReady.current = true
                    setReadOnceClosedPhase(phase)
                  }} className="rounded-xl border border-cyan-400 px-5 py-2.5 font-bold text-cyan-200">
                    Đã đọc một lần — ẩn tài liệu
                  </button>
                </div>
                {actionControls}
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
                {actionControls}
                <PracticeContextPanel lessonId={lesson.lessonId} context={practiceContext} />
              </div>
            )
          ) : (
            actionControls
          )}
        </div>
      )}
    </section>
  )
}
