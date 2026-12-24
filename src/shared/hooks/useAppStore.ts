import { create } from 'zustand'
import {
  createJSONStorage,
  persist,
  type PersistStorage,
  type StateStorage
} from 'zustand/middleware'
import { z } from 'zod'
import { getBundledCatalog } from '../../content/catalog'
import { CORE_80_20_LESSONS } from '../../content/core8020Track'
import type { CanonicalLesson, CefrLevel } from '../../content/schema'
import { contractRevision } from '../../domain/progress/evidenceContract'
import {
  LEARNER_PREFS_STORAGE_KEY,
  loadLearnerPreferences,
  resetLearnerPreferences,
  saveLearnerPreferences,
  type LearnerPreferences,
  type TestOutLevel
} from '../../infrastructure/storage/learnerPreferences'
import {
  appendAttempt,
  applyReviewResult,
  applyTransferOutcome,
  assessReview,
  assessTransfer,
  createEmptyLessonProgress,
  type AttemptAssessment,
  type AttemptEvidence,
  type EvidenceContract,
  type AttemptProcessEvidence,
  type DurableCapabilityPhase,
  type InputProgress,
  type ProgressByLesson
} from '../../domain/progress/progress'
import {
  MAX_CUSTOM_CARDS,
  countCustomDeckCards,
  createEmptyDailyStreak,
  recordStudyDate,
  reviewSrsCard,
  type CustomDeck,
  type DailyStreak,
  type SrsCardState,
  type SrsRating
} from '../../domain/progress/srs'
import { addStudyMinutes as addStudyMinutesToLog, pruneStudyLog, type StudyLog } from '../../domain/progress/studyTime'
import { appendInterviewMock, type InterviewMock } from '../../domain/learning/interviewMock'
import {
  addStoryEntry,
  markStoryPracticedEntry,
  removeStoryEntry,
  updateStoryEntry,
  type StoryEntry,
  type StoryInput
} from '../../domain/progress/storyBank'
import {
  CURRENT_STORAGE_VERSION,
  createBackup,
  migrateProgressEnvelope,
  parseBackup,
  type ProgressBackup,
  type ProgressEnvelope
} from '../../infrastructure/storage/progressStorage'
import { withLegacyKey } from '../../infrastructure/storage/legacyKey'
import {
  STAR_STORY_TEXT_KEY,
  clearStarStoryTexts,
  loadStarStoryTexts,
  saveStarStoryTexts,
  type StarStoryTexts
} from '../../infrastructure/storage/starStoryText'
import { buildWeeklySummary } from '../../domain/progress/weeklySummary'
import { checkStarStoryInput, type StarStoryInput } from '../../domain/progress/starStories'
import { clearByokApiKey } from '../../infrastructure/ai/aiCoachConfig'

const catalog = getBundledCatalog()
const allLessons: CanonicalLesson[] = [...catalog.lessons, ...CORE_80_20_LESSONS]

function revisionOf(lessonId: string): number {
  return allLessons.find((lesson) => lesson.lessonId === lessonId)?.contentRevision ?? 1
}

/** Fresh progress for a lesson, stamped with the lesson's current content revision. */
function emptyProgress(lessonId: string) {
  return createEmptyLessonProgress(revisionOf(lessonId))
}
const memoryValues = new Map<string, string>()
const memoryStorage: StateStorage = {
  getItem: (name) => memoryValues.get(name) ?? null,
  setItem: (name, value) => { memoryValues.set(name, value) },
  removeItem: (name) => { memoryValues.delete(name) }
}

/** Picks browser storage, or an in-memory fallback (progress lost on close) when it is unavailable. */
export function selectStorage(
  win: Pick<Window, 'localStorage'> | undefined
): { storage: StateStorage; memoryOnly: boolean } {
  try {
    if (win?.localStorage) return { storage: win.localStorage, memoryOnly: false }
  } catch {
    // Access itself can throw (blocked site data); fall through to memory.
  }
  return { storage: memoryStorage, memoryOnly: true }
}

const storageSelection = selectStorage(typeof window === 'undefined' ? undefined : window)
/** The key carries the data version so a future format change picks a new key; v3 is the key used before. */
const PERSIST_KEY = 'language-learning-companion-storage-v6'
const LEGACY_PERSIST_KEY = 'language-learning-companion-storage-v3'

function newStoryId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `story-${Date.now()}`
}

let preferencesUnsaved = false

/** Changes build on the stored preferences, so another tab's choice is not overwritten by a stale copy. */
function latestPreferences(inMemory: LearnerPreferences): LearnerPreferences {
  // After a refused write this tab holds the only copy of its choices.
  return preferencesUnsaved ? inMemory : loadLearnerPreferences()
}

function storePreferences(next: LearnerPreferences): void {
  preferencesUnsaved = !saveLearnerPreferences(next)
}

/** An import never deletes the learner's STAR text on this device: text of an id missing from the backup is kept and simply not shown. */
function keepLocalTexts(): StarStoryTexts {
  return loadStarStoryTexts()
}

export type PersistenceStatus = 'ok' | 'memory-only' | 'quarantined' | 'write-failed'

const baselinePersistenceStatus: PersistenceStatus = storageSelection.memoryOnly ? 'memory-only' : 'ok'
let storeReady = false
let deferredPersistenceStatus: PersistenceStatus | null = null
let suppressPersistWrite = false

function markPersistence(status: PersistenceStatus): void {
  if (!storeReady) {
    deferredPersistenceStatus = status
    return
  }
  if (useAppStore.getState().persistence.status === status) return
  // Status is not persisted, so it must not trigger a storage write.
  suppressPersistWrite = true
  try {
    useAppStore.setState({ persistence: { status } })
  } finally {
    suppressPersistWrite = false
  }
}

export interface AttemptPolicy {
  reviewIntervals: number[]
  contract: EvidenceContract
}

export interface AppState {
  theme: 'dark' | 'light'
  currentCefrLevel: CefrLevel | null
  activeLessonId: string | null
  lessons: CanonicalLesson[]
  contentErrors: typeof catalog.errors
  learnerPreferences: LearnerPreferences
  lessonProgress: ProgressByLesson
  srsProgress: Record<string, SrsCardState>
  savedCardIds: string[]
  customDecks: CustomDeck[]
  dailyStreak: DailyStreak
  /** Phút học thật theo ngày (YYYY-MM-DD), tối đa 90 ngày gần nhất. */
  studyLog: StudyLog
  /** Kết quả mock cổng T7, tối đa 100 mục mới nhất; không chứa nội dung trả lời. */
  interviewMocks: InterviewMock[]
  /** Whether progress is actually being saved; never persisted. */
  persistence: { status: PersistenceStatus }
  setCefrLevel: (level: CefrLevel | null) => void
  updateLearnerPreferences: (partial: Partial<LearnerPreferences>) => void
  recordTestOut: (level: TestOutLevel) => void
  setActiveLessonId: (lessonId: string | null) => void
  setCurrentSection: (lessonId: string, sectionId: string | null) => void
  setActivePhase: (lessonId: string, phase: DurableCapabilityPhase | null) => void
  setActiveProcessEvidence: (lessonId: string, evidence: AttemptProcessEvidence | null) => void
  /** Saves (or clears with null) where guided input practice stopped, so a reload can resume it. */
  setInputProgress: (lessonId: string, progress: InputProgress | null) => void
  markExerciseCorrect: (lessonId: string, exerciseId: string) => void
  markLessonComplete: (lessonId: string, completed: boolean) => void
  /** Saves the attempt and returns the stored assessment (transfer and review only). */
  recordCapabilityAttempt: (attempt: AttemptEvidence, policy: AttemptPolicy) => AttemptAssessment | null
  /** Stories the learner can tell in interviews: short labels and competencies only. */
  storyBank: StoryEntry[]
  addStory: (story: StoryInput) => string | null
  /** Learner-written STAR text, kept outside the persisted state and every backup. */
  starTexts: StarStoryTexts
  saveStarStory: (input: StarStoryInput) => { ok: true; id: string } | { ok: false; reason: string }
  updateStory: (id: string, patch: Partial<StoryInput>) => boolean
  removeStory: (id: string) => { ok: true } | { ok: false; reason: string }
  markStoryPracticed: (id: string) => void
  toggleSavedCard: (cardId: string) => void
  recordSrsReview: (cardId: string, rating: SrsRating, now?: Date) => void
  addCustomDeck: (name: string, cards: Array<{ front: string; back: string }>, now?: Date) => boolean
  saveCoachSrsCard: (front: string, back: string, deckName?: string) => string | null
  deleteCustomDeck: (deckId: string) => void
  recordDailyStudyActivity: (now?: Date) => void
  addStudyMinutes: (minutes: number, now?: Date) => void
  recordInterviewMock: (entry: InterviewMock) => void
  /** `false` when the replacement could not be written; the tab then keeps the progress it had. */
  restoreEnvelope: (envelope: ProgressEnvelope) => boolean
  restartLesson: (lessonId: string) => void
  startLessonRepeat: (lessonId: string) => void
  resetProgress: () => void
}

export type PersistedAppState = Pick<
  AppState,
  | 'theme'
  | 'currentCefrLevel'
  | 'activeLessonId'
  | 'lessonProgress'
  | 'storyBank'
  | 'srsProgress'
  | 'savedCardIds'
  | 'customDecks'
  | 'dailyStreak'
> & Partial<Pick<AppState, 'studyLog' | 'interviewMocks'>>

/** Trạng thái đã qua migration: hai trường mới luôn có (mặc định rỗng). */
type MigratedAppState = PersistedAppState & Pick<AppState, 'studyLog' | 'interviewMocks'>

let persistenceQuarantined = false
let persistenceRecoveryEpoch = 0
let activeHydrationRecoveryEpoch = 0
let migrationWriteAuthorized = false
const validatedMigrationStates = new WeakSet<object>()

function allowPersistenceRecovery(): void {
  persistenceRecoveryEpoch += 1
  migrationWriteAuthorized = false
  persistenceQuarantined = false
  markPersistence(baselinePersistenceStatus)
}

/**
 * Blocks automatic writes after hydration rejects stored data. Recovery actions
 * explicitly clear the quarantine before replacing that data with validated state.
 * A failing write (quota, blocked storage) is reported through `persistence.status`
 * instead of throwing out of the user action that triggered it.
 */
export function withPersistenceQuarantine(
  storage: PersistStorage<PersistedAppState | null>
): PersistStorage<PersistedAppState | null> {
  return {
    getItem: (name) => storage.getItem(name),
    setItem: (name, value) => {
      if (suppressPersistWrite) return undefined
      if (persistenceQuarantined) {
        if (!migrationWriteAuthorized) return undefined
        migrationWriteAuthorized = false
      }
      try {
        const result = storage.setItem(name, value)
        if (storeReady && useAppStore.getState().persistence.status === 'write-failed') {
          markPersistence(baselinePersistenceStatus)
        }
        return result
      } catch {
        markPersistence('write-failed')
        return undefined
      }
    },
    removeItem: (name) => storage.removeItem(name)
  }
}

/**
 * Applies progress written by another tab. Local-only fields such as the open lesson are kept,
 * and the applied state is not written back, so two tabs cannot ping-pong the same key.
 */
export async function handleStorageEvent(event: StorageEvent): Promise<void> {
  // STAR text and preferences have their own keys, so they follow other tabs even while the main data is quarantined.
  if (event.key === STAR_STORY_TEXT_KEY) {
    applyWithoutWriting({ starTexts: loadStarStoryTexts() })
    return
  }
  if (event.key === LEARNER_PREFS_STORAGE_KEY) {
    preferencesUnsaved = false
    applyWithoutWriting({ learnerPreferences: loadLearnerPreferences() })
    return
  }
  if (event.key !== PERSIST_KEY || persistenceQuarantined) return
  const storage = useAppStore.persist.getOptions().storage
  const stored = await storage?.getItem(PERSIST_KEY)
  if (!stored) return
  const external = migratePersistedAppState(stored.state, stored.version ?? 0)
  if (!external) return
  applyWithoutWriting({
    theme: external.theme,
    currentCefrLevel: external.currentCefrLevel,
    lessonProgress: external.lessonProgress,
    storyBank: external.storyBank,
    srsProgress: external.srsProgress,
    savedCardIds: external.savedCardIds,
    customDecks: external.customDecks,
    dailyStreak: external.dailyStreak,
    studyLog: external.studyLog,
    interviewMocks: external.interviewMocks
  })
}

function applyWithoutWriting(partial: Partial<AppState>): void {
  suppressPersistWrite = true
  try {
    useAppStore.setState(partial)
  } finally {
    suppressPersistWrite = false
  }
}

/** The stored progress string exactly as saved, unparsed, so quarantined data can be kept as a file. */
export function readStoredProgress(): string | null {
  try {
    const raw = withLegacyKey(storageSelection.storage, PERSIST_KEY, LEGACY_PERSIST_KEY).getItem(PERSIST_KEY)
    return typeof raw === 'string' ? raw : null
  } catch {
    return null
  }
}

function createAppPersistStorage(): PersistStorage<PersistedAppState | null> | undefined {
  const storage = createJSONStorage<PersistedAppState | null>(() =>
    withLegacyKey(storageSelection.storage, PERSIST_KEY, LEGACY_PERSIST_KEY))
  return storage ? withPersistenceQuarantine(storage) : undefined
}

const PersistedAppStateMetadataSchema = z.object({
  theme: z.enum(['dark', 'light']),
  currentCefrLevel: z.enum(['A2', 'B1', 'B2', 'C1']).nullable().default(null),
  activeLessonId: z.string().nullable().default(null),
  lessonProgress: z.record(z.unknown()),
  storyBank: z.array(z.unknown()).optional(),
  srsProgress: z.record(z.unknown()).optional(),
  savedCardIds: z.array(z.unknown()).optional(),
  customDecks: z.array(z.unknown()).optional(),
  dailyStreak: z.unknown().optional(),
  studyLog: z.record(z.unknown()).optional(),
  interviewMocks: z.array(z.unknown()).optional()
}).strict()

/** Returns null when persisted data is unsupported or cannot be validated safely. */
export function migratePersistedAppState(
  persisted: unknown,
  version: number
): MigratedAppState | null {
  if (version !== 3 && version !== 4 && version !== 5 && version !== 6 && version !== CURRENT_STORAGE_VERSION) return null
  const metadata = PersistedAppStateMetadataSchema.safeParse(persisted)
  if (!metadata.success) return null

  const migrated = migrateProgressEnvelope({
    storageVersion: version,
    lessonProgress: metadata.data.lessonProgress,
    settings: { theme: metadata.data.theme },
    // Two builds wrote version 6: the story bank marks one shape, the SRS fields the other.
    ...(metadata.data.storyBank !== undefined || version === CURRENT_STORAGE_VERSION
      ? { storyBank: metadata.data.storyBank ?? [] }
      : {}),
    ...(metadata.data.srsProgress !== undefined || version === CURRENT_STORAGE_VERSION
      ? {
          srsProgress: metadata.data.srsProgress ?? {},
          savedCardIds: metadata.data.savedCardIds ?? [],
          customDecks: metadata.data.customDecks ?? [],
          dailyStreak: metadata.data.dailyStreak ?? createEmptyDailyStreak()
        }
      : {}),
    // Hai trường tùy chọn chỉ có ở version hiện tại; thiếu thì dùng mặc định rỗng của schema.
    ...(version === CURRENT_STORAGE_VERSION
      ? {
          ...(metadata.data.studyLog !== undefined ? { studyLog: metadata.data.studyLog } : {}),
          ...(metadata.data.interviewMocks !== undefined ? { interviewMocks: metadata.data.interviewMocks } : {})
        }
      : {})
  })
  if (!migrated.success) return null

  return {
    theme: migrated.data.settings.theme,
    currentCefrLevel: metadata.data.currentCefrLevel,
    activeLessonId: metadata.data.activeLessonId,
    lessonProgress: migrated.data.lessonProgress,
    storyBank: migrated.data.storyBank,
    srsProgress: migrated.data.srsProgress,
    savedCardIds: migrated.data.savedCardIds,
    customDecks: migrated.data.customDecks,
    dailyStreak: migrated.data.dailyStreak,
    studyLog: migrated.data.studyLog,
    interviewMocks: migrated.data.interviewMocks
  }
}

export function createCapabilityBackup(
  source: Pick<AppState, 'theme' | 'lessonProgress' | 'storyBank' | 'srsProgress' | 'savedCardIds' | 'customDecks' | 'dailyStreak' | 'studyLog' | 'interviewMocks'> & Partial<Pick<AppState, 'starTexts'>>,
  exportedAt = new Date().toISOString(),
  now = new Date()
): ProgressBackup {
  const lessonProgress = Object.fromEntries(
    Object.entries(source.lessonProgress).map(([lessonId, progress]) => [
      lessonId,
      {
        ...progress,
        recentAttempts: progress.recentAttempts.map((attempt) => ({
          ...attempt,
          process: attempt.process ?? null
        }))
      }
    ])
  )
  return createBackup({
    storageVersion: CURRENT_STORAGE_VERSION,
    lessonProgress,
    settings: { theme: source.theme },
    storyBank: source.storyBank,
    srsProgress: source.srsProgress,
    savedCardIds: source.savedCardIds,
    customDecks: source.customDecks,
    dailyStreak: source.dailyStreak,
    studyLog: source.studyLog,
    interviewMocks: source.interviewMocks
  }, exportedAt, buildWeeklySummary(source.studyLog, source.storyBank, source.starTexts ?? {}, now))
}

export const parseCapabilityBackup = parseBackup

function newDeckId(now: Date): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? `deck-${crypto.randomUUID()}`
    : `deck-${now.getTime()}`
}

export const useAppStore = create<AppState>()(
  persist<AppState, [], [], PersistedAppState | null>(
    (set, get) => ({
      theme: 'dark',
      currentCefrLevel: null,
      activeLessonId: null,
      lessons: allLessons,
      contentErrors: catalog.errors,
      learnerPreferences: loadLearnerPreferences(),
      lessonProgress: {},
      storyBank: [],
      starTexts: loadStarStoryTexts(),
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: createEmptyDailyStreak(),
      studyLog: {},
      interviewMocks: [],
      persistence: { status: baselinePersistenceStatus },

      setCefrLevel: (currentCefrLevel) => set({ currentCefrLevel, activeLessonId: null }),
      updateLearnerPreferences: (partial) => set((state) => {
        const current = latestPreferences(state.learnerPreferences)
        const next: LearnerPreferences = {
          ...current,
          ...partial,
          testedOutLevels: partial.testedOutLevels ?? current.testedOutLevels
        }
        storePreferences(next)
        return { learnerPreferences: next }
      }),
      recordTestOut: (level) => set((state) => {
        const current = latestPreferences(state.learnerPreferences)
        const testedOutLevels = current.testedOutLevels.includes(level)
          ? current.testedOutLevels
          : [...current.testedOutLevels, level]
        const next: LearnerPreferences = { ...current, testedOutLevels }
        storePreferences(next)
        return { learnerPreferences: next }
      }),
      setActiveLessonId: (activeLessonId) => set({ activeLessonId }),
      setCurrentSection: (lessonId, currentSectionId) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: {
              ...current,
              status: current.status === 'completed' ? 'completed' : 'in-progress',
              currentSectionId,
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      setActivePhase: (lessonId, activePhase) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: {
              ...current,
              status: current.status === 'completed' ? 'completed' : 'in-progress',
              activePhase,
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      setActiveProcessEvidence: (lessonId, activeProcessEvidence) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: { ...current, activeProcessEvidence, lastActivityAt: new Date().toISOString() }
          }
        }
      }),
      setInputProgress: (lessonId, inputProgress) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        const { inputProgress: _previous, ...rest } = current
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: inputProgress === null ? rest : { ...rest, inputProgress }
          }
        }
      }),
      markExerciseCorrect: (lessonId, exerciseId) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        if (current.completedExerciseIds.includes(exerciseId)) return {}
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: {
              ...current,
              status: 'in-progress',
              completedExerciseIds: [...current.completedExerciseIds, exerciseId],
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      markLessonComplete: (lessonId, completed) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: {
              ...current,
              status: completed ? 'completed' : 'in-progress',
              activePhase: null,
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      recordCapabilityAttempt: (rawAttempt, policy) => {
        let assessment: AttemptAssessment | null = null
        set((state) => {
          const current = state.lessonProgress[rawAttempt.lessonId] ?? emptyProgress(rawAttempt.lessonId)
          const preserveActiveCycle = rawAttempt.phase === 'review' && current.status === 'in-progress'
          assessment = rawAttempt.phase === 'transfer'
            ? assessTransfer(rawAttempt, policy.contract)
            : rawAttempt.phase === 'review'
              ? assessReview(rawAttempt, policy.contract)
              : null
          const attempt: AttemptEvidence = assessment
            ? { ...rawAttempt, assessment, contentRevision: contractRevision(policy.contract) }
            : rawAttempt
          const attemptedAt = new Date(attempt.attemptedAt)
          let next = appendAttempt(current, attempt)
          const nextPhase: DurableCapabilityPhase | null = attempt.phase === 'baseline'
            ? 'input'
            : attempt.phase === 'performance'
              ? 'retry'
              : attempt.phase === 'retry'
                ? 'transfer'
                : null
          next = {
            ...next,
            activePhase: preserveActiveCycle ? current.activePhase : nextPhase,
            activeProcessEvidence: preserveActiveCycle
              ? current.activeProcessEvidence
              : nextPhase === null
                ? null
                : attempt.process ?? current.activeProcessEvidence
          }
          if (attempt.phase === 'transfer' && assessment) {
            next = applyTransferOutcome(next, assessment, policy.reviewIntervals, attemptedAt)
            if (!assessment.qualifies) next = { ...next, activeProcessEvidence: current.activeProcessEvidence }
          } else if (attempt.phase === 'review' && assessment) {
            next = {
              ...applyReviewResult(next, assessment.qualifies, policy.reviewIntervals, attemptedAt),
              status: preserveActiveCycle ? 'in-progress' : 'completed',
              activePhase: preserveActiveCycle ? current.activePhase : null
            }
          }
          return {
            lessonProgress: { ...state.lessonProgress, [attempt.lessonId]: next },
            dailyStreak: recordStudyDate(state.dailyStreak, attemptedAt)
          }
        })
        return assessment
      },
      addStory: (story) => {
        const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `story-${Date.now()}`
        const result = addStoryEntry(useAppStore.getState().storyBank, story, new Date(), id)
        if (!result.ok) return null
        set({ storyBank: result.stories })
        return id
      },
      updateStory: (id, patch) => {
        const result = updateStoryEntry(useAppStore.getState().storyBank, id, patch)
        if (!result.ok) return false
        set({ storyBank: result.stories })
        return true
      },
      saveStarStory: (input) => {
        const checked = checkStarStoryInput(input)
        if (!checked.ok) return checked
        const state = get()
        const existing = input.id !== undefined && state.storyBank.some((story) => story.id === input.id)
        const id = existing && input.id !== undefined ? input.id : newStoryId()
        const bankInput = { label: checked.label, competencyIds: [checked.competency] }
        const result = existing
          ? updateStoryEntry(state.storyBank, id, bankInput)
          : addStoryEntry(state.storyBank, bankInput, new Date(), id)
        if (!result.ok) return result
        const starTexts = { ...loadStarStoryTexts(), [id]: checked.parts }
        if (!saveStarStoryTexts(starTexts)) return { ok: false, reason: 'Trình duyệt không cho lưu văn bản STAR; chưa có gì được thay đổi.' }
        set({ storyBank: result.stories, starTexts })
        return { ok: true, id }
      },
      removeStory: (id) => {
        const state = get()
        const { [id]: _removed, ...starTexts } = loadStarStoryTexts()
        if (!saveStarStoryTexts(starTexts)) return { ok: false, reason: 'Trình duyệt không cho lưu văn bản STAR; chưa có gì được thay đổi.' }
        set({ storyBank: removeStoryEntry(state.storyBank, id), starTexts })
        return { ok: true }
      },
      markStoryPracticed: (id) => set((state) => ({ storyBank: markStoryPracticedEntry(state.storyBank, id, new Date()) })),
      toggleSavedCard: (cardId) => set((state) => {
        const exists = state.savedCardIds.includes(cardId)
        return {
          savedCardIds: exists
            ? state.savedCardIds.filter((id) => id !== cardId)
            : [...state.savedCardIds, cardId]
        }
      }),
      recordSrsReview: (cardId, rating, now = new Date()) => set((state) => {
        const nextState = reviewSrsCard(state.srsProgress[cardId], rating, now)
        const savedCardIds = state.savedCardIds.includes(cardId)
          ? state.savedCardIds
          : [...state.savedCardIds, cardId]
        return {
          savedCardIds,
          srsProgress: { ...state.srsProgress, [cardId]: nextState }
        }
      }),
      addCustomDeck: (name, cards, now = new Date()) => {
        const trimmedName = name.trim()
        const validCards = cards
          .map((card) => ({ front: card.front.trim(), back: card.back.trim() }))
          .filter((card) => card.front.length > 0 && card.back.length > 0)
        if (!trimmedName || validCards.length === 0) return false
        const currentCount = countCustomDeckCards(get().customDecks)
        const remaining = MAX_CUSTOM_CARDS - currentCount
        if (remaining <= 0) return false
        const deckId = newDeckId(now)
        const accepted = validCards.slice(0, remaining).map((card, idx) => ({
          id: `custom:${deckId}:${idx + 1}`,
          front: card.front,
          back: card.back
        }))
        set((state) => ({
          customDecks: [
            ...state.customDecks,
            { deckId, name: trimmedName, createdAt: now.toISOString(), cards: accepted }
          ],
          savedCardIds: [
            ...state.savedCardIds,
            ...accepted.map((card) => card.id).filter((id) => !state.savedCardIds.includes(id))
          ]
        }))
        return true
      },
      saveCoachSrsCard: (front, back, deckName = 'Ghi chú sửa câu & Tra cứu') => {
        const cleanFront = front.trim()
        const cleanBack = back.trim()
        if (!cleanFront || !cleanBack) return null

        const state = get()
        const normalizedFront = cleanFront.toLowerCase()
        for (const deck of state.customDecks) {
          const existing = deck.cards.find((card) => card.front.trim().toLowerCase() === normalizedFront)
          if (existing) {
            if (!state.savedCardIds.includes(existing.id)) {
              set((curr) => ({ savedCardIds: [...curr.savedCardIds, existing.id] }))
            }
            return existing.id
          }
        }

        if (countCustomDeckCards(state.customDecks) >= MAX_CUSTOM_CARDS) {
          return null
        }

        const now = new Date()
        const targetDeck = state.customDecks.find((deck) => deck.name === deckName)
        const deckId = targetDeck?.deckId ?? newDeckId(now)
        const nextOrdinal = (targetDeck?.cards.length ?? 0) + 1
        const cardId = `custom:${deckId}:${nextOrdinal}-${now.getTime()}`
        const newCard = { id: cardId, front: cleanFront, back: cleanBack }

        set((curr) => {
          const hasDeck = curr.customDecks.some((deck) => deck.deckId === deckId)
          const nextDecks = hasDeck
            ? curr.customDecks.map((deck) => deck.deckId === deckId
                ? { ...deck, cards: [...deck.cards, newCard] }
                : deck)
            : [
                ...curr.customDecks,
                { deckId, name: deckName, createdAt: now.toISOString(), cards: [newCard] }
              ]
          return {
            customDecks: nextDecks,
            savedCardIds: curr.savedCardIds.includes(cardId)
              ? curr.savedCardIds
              : [...curr.savedCardIds, cardId]
          }
        })
        return cardId
      },
      deleteCustomDeck: (deckId) => set((state) => {
        const removedIds = new Set(
          state.customDecks.find((deck) => deck.deckId === deckId)?.cards.map((card) => card.id) ?? []
        )
        return {
          customDecks: state.customDecks.filter((deck) => deck.deckId !== deckId),
          savedCardIds: state.savedCardIds.filter((id) => !removedIds.has(id))
        }
      }),
      recordDailyStudyActivity: (now = new Date()) => set((state) => ({
        dailyStreak: recordStudyDate(state.dailyStreak, now)
      })),
      addStudyMinutes: (minutes, now = new Date()) => set((state) => {
        const studyLog = addStudyMinutesToLog(state.studyLog, minutes, now)
        return studyLog === state.studyLog ? state : { studyLog, dailyStreak: recordStudyDate(state.dailyStreak, now) }
      }),
      recordInterviewMock: (entry) => set((state) => ({
        interviewMocks: appendInterviewMock(state.interviewMocks, entry),
        dailyStreak: recordStudyDate(state.dailyStreak, new Date(entry.at))
      })),
      restoreEnvelope: (envelope) => {
        const before = get()
        const wasQuarantined = persistenceQuarantined || before.persistence.status === 'quarantined'
        allowPersistenceRecovery()
        set({
          theme: envelope.settings.theme,
          lessonProgress: envelope.lessonProgress,
          storyBank: envelope.storyBank,
          starTexts: keepLocalTexts(),
          srsProgress: envelope.srsProgress,
          savedCardIds: envelope.savedCardIds,
          customDecks: envelope.customDecks,
          dailyStreak: envelope.dailyStreak,
          studyLog: pruneStudyLog(envelope.studyLog, new Date()),
          interviewMocks: envelope.interviewMocks,
          activeLessonId: null
        })
        if (get().persistence.status !== 'write-failed') return true
        // Keeping the replacement in memory would let a later write overwrite the stored progress.
        suppressPersistWrite = true
        try {
          set({
            theme: before.theme,
            lessonProgress: before.lessonProgress,
            storyBank: before.storyBank,
            starTexts: before.starTexts,
            srsProgress: before.srsProgress,
            savedCardIds: before.savedCardIds,
            customDecks: before.customDecks,
            dailyStreak: before.dailyStreak,
            studyLog: before.studyLog,
            interviewMocks: before.interviewMocks,
            activeLessonId: before.activeLessonId
          })
        } finally {
          suppressPersistWrite = false
        }
        if (wasQuarantined) {
          persistenceQuarantined = true
          markPersistence('quarantined')
        }
        return false
      },
      restartLesson: (lessonId) => set((state) => ({
        lessonProgress: {
          ...state.lessonProgress,
          [lessonId]: emptyProgress(lessonId)
        }
      })),
      startLessonRepeat: (lessonId) => set((state) => {
        const { inputProgress: _previous, ...current } = state.lessonProgress[lessonId] ?? emptyProgress(lessonId)
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: {
              ...current,
              status: 'in-progress',
              currentSectionId: null,
              completedSectionIds: [],
              activePhase: null,
              completedExerciseIds: [],
              activeProcessEvidence: null,
              transferCompleted: false,
              contentRevision: revisionOf(lessonId),
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      resetProgress: () => {
        allowPersistenceRecovery()
        clearByokApiKey()
        resetLearnerPreferences()
        preferencesUnsaved = false
        clearStarStoryTexts()
        set({
          currentCefrLevel: null,
          activeLessonId: null,
          learnerPreferences: loadLearnerPreferences(),
          lessonProgress: {},
          storyBank: [],
          starTexts: {},
          srsProgress: {},
          savedCardIds: [],
          customDecks: [],
          dailyStreak: createEmptyDailyStreak(),
          studyLog: {},
          interviewMocks: []
        })
      }
    }),
    {
      name: PERSIST_KEY,
      version: CURRENT_STORAGE_VERSION,
      storage: createAppPersistStorage(),
      onRehydrateStorage: () => {
        const recoveryEpoch = persistenceRecoveryEpoch
        activeHydrationRecoveryEpoch = recoveryEpoch
        migrationWriteAuthorized = false
        persistenceQuarantined = true
        return (_state, error) => {
          if (recoveryEpoch !== persistenceRecoveryEpoch) return
          migrationWriteAuthorized = false
          persistenceQuarantined = error !== undefined
          markPersistence(error !== undefined ? 'quarantined' : baselinePersistenceStatus)
        }
      },
      migrate: (persisted, version) => {
        const migrated = migratePersistedAppState(persisted, version)
        if (!migrated) throw new Error('Persisted app state is unsupported or invalid')
        validatedMigrationStates.add(migrated)
        return migrated
      },
      merge: (persisted, current) => {
        const migrated = typeof persisted === 'object'
          && persisted !== null
          && validatedMigrationStates.delete(persisted)
        if (activeHydrationRecoveryEpoch !== persistenceRecoveryEpoch) return current
        if (persisted === undefined) return current
        const validated = migratePersistedAppState(persisted, CURRENT_STORAGE_VERSION)
        if (!validated) throw new Error('Persisted app state is unsupported or invalid')
        migrationWriteAuthorized = migrated
        return { ...current, ...validated }
      },
      partialize: (state) => ({
        theme: state.theme,
        currentCefrLevel: state.currentCefrLevel,
        activeLessonId: state.activeLessonId,
        lessonProgress: state.lessonProgress,
        storyBank: state.storyBank,
        srsProgress: state.srsProgress,
        savedCardIds: state.savedCardIds,
        customDecks: state.customDecks,
        dailyStreak: state.dailyStreak,
        studyLog: state.studyLog,
        interviewMocks: state.interviewMocks
      })
    }
  )
)

storeReady = true
if (deferredPersistenceStatus) markPersistence(deferredPersistenceStatus)
