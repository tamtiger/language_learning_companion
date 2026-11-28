import { create } from 'zustand'
import {
  createJSONStorage,
  persist,
  type PersistStorage,
  type StateStorage
} from 'zustand/middleware'
import { z } from 'zod'
import { getBundledCatalog } from '../../content/catalog'
import { CORE_80_20_LESSONS } from '../../content/core_80_20_track'
import type { CanonicalLesson, CefrLevel } from '../../content/schema'
import {
  loadLearnerPreferences,
  resetLearnerPreferences,
  saveLearnerPreferences,
  type LearnerPreferences,
  type TestOutLevel
} from '../../infrastructure/storage/learner_preferences'
import {
  appendAttempt,
  applyReviewResult,
  createEmptyLessonProgress,
  scheduleTransferReview,
  type AttemptEvidence,
  type AttemptProcessEvidence,
  type DurableCapabilityPhase,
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
import {
  createBackup,
  migrateProgressEnvelope,
  parseBackup,
  type ProgressBackup,
  type ProgressEnvelope
} from '../../infrastructure/storage/progress_storage'
import { clearByokApiKey } from '../../infrastructure/ai/ai_coach_config'

const catalog = getBundledCatalog()
const memoryValues = new Map<string, string>()
const memoryStorage: StateStorage = {
  getItem: (name) => memoryValues.get(name) ?? null,
  setItem: (name, value) => { memoryValues.set(name, value) },
  removeItem: (name) => { memoryValues.delete(name) }
}

function getSafeStorage(): StateStorage {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : memoryStorage
  } catch {
    return memoryStorage
  }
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
  setTheme: (theme: 'dark' | 'light') => void
  setCefrLevel: (level: CefrLevel | null) => void
  updateLearnerPreferences: (partial: Partial<LearnerPreferences>) => void
  recordTestOut: (level: TestOutLevel) => void
  setActiveLessonId: (lessonId: string | null) => void
  setCurrentSection: (lessonId: string, sectionId: string | null) => void
  setActivePhase: (lessonId: string, phase: DurableCapabilityPhase | null) => void
  setActiveProcessEvidence: (lessonId: string, evidence: AttemptProcessEvidence | null) => void
  markExerciseCorrect: (lessonId: string, exerciseId: string) => void
  markLessonComplete: (lessonId: string, completed: boolean) => void
  recordCapabilityAttempt: (attempt: AttemptEvidence, reviewIntervals: number[]) => void
  toggleSavedCard: (cardId: string) => void
  recordSrsReview: (cardId: string, rating: SrsRating, now?: Date) => void
  addCustomDeck: (name: string, cards: Array<{ front: string; back: string }>, now?: Date) => boolean
  saveCoachSrsCard: (front: string, back: string, deckName?: string) => string | null
  deleteCustomDeck: (deckId: string) => void
  recordDailyStudyActivity: (now?: Date) => void
  restoreEnvelope: (envelope: ProgressEnvelope) => void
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
  | 'srsProgress'
  | 'savedCardIds'
  | 'customDecks'
  | 'dailyStreak'
>

let persistenceQuarantined = false
let persistenceRecoveryEpoch = 0
let activeHydrationRecoveryEpoch = 0
let migrationWriteAuthorized = false
const validatedMigrationStates = new WeakSet<object>()

function allowPersistenceRecovery(): void {
  persistenceRecoveryEpoch += 1
  migrationWriteAuthorized = false
  persistenceQuarantined = false
}

/**
 * Blocks automatic writes after hydration rejects stored data. Recovery actions
 * explicitly clear the quarantine before replacing that data with validated state.
 */
export function withPersistenceQuarantine(
  storage: PersistStorage<PersistedAppState | null>
): PersistStorage<PersistedAppState | null> {
  return {
    getItem: (name) => storage.getItem(name),
    setItem: (name, value) => {
      if (persistenceQuarantined) {
        if (!migrationWriteAuthorized) return undefined
        migrationWriteAuthorized = false
      }
      return storage.setItem(name, value)
    },
    removeItem: (name) => storage.removeItem(name)
  }
}

function createAppPersistStorage(): PersistStorage<PersistedAppState | null> | undefined {
  const storage = createJSONStorage<PersistedAppState | null>(getSafeStorage)
  return storage ? withPersistenceQuarantine(storage) : undefined
}

const PersistedAppStateMetadataSchema = z.object({
  theme: z.enum(['dark', 'light']),
  currentCefrLevel: z.enum(['A2', 'B1', 'B2', 'C1']).nullable().default(null),
  activeLessonId: z.string().nullable().default(null),
  lessonProgress: z.record(z.unknown()),
  srsProgress: z.record(z.unknown()).optional(),
  savedCardIds: z.array(z.unknown()).optional(),
  customDecks: z.array(z.unknown()).optional(),
  dailyStreak: z.unknown().optional()
}).strict()

/** Returns null when persisted data is unsupported or cannot be validated safely. */
export function migratePersistedAppState(
  persisted: unknown,
  version: number
): PersistedAppState | null {
  if (version !== 3 && version !== 4 && version !== 5 && version !== 6) return null
  const metadata = PersistedAppStateMetadataSchema.safeParse(persisted)
  if (!metadata.success) return null

  const candidate = version === 6
    ? {
        storageVersion: 6,
        lessonProgress: metadata.data.lessonProgress,
        srsProgress: metadata.data.srsProgress,
        savedCardIds: metadata.data.savedCardIds,
        customDecks: metadata.data.customDecks,
        dailyStreak: metadata.data.dailyStreak,
        settings: { theme: metadata.data.theme }
      }
    : {
        storageVersion: version,
        lessonProgress: metadata.data.lessonProgress,
        settings: { theme: metadata.data.theme }
      }

  const migrated = migrateProgressEnvelope(candidate)
  if (!migrated.success) return null

  return {
    theme: migrated.data.settings.theme,
    currentCefrLevel: metadata.data.currentCefrLevel,
    activeLessonId: metadata.data.activeLessonId,
    lessonProgress: migrated.data.lessonProgress,
    srsProgress: migrated.data.srsProgress,
    savedCardIds: migrated.data.savedCardIds,
    customDecks: migrated.data.customDecks,
    dailyStreak: migrated.data.dailyStreak
  }
}

export function createCapabilityBackup(
  source: Pick<AppState, 'theme' | 'lessonProgress' | 'srsProgress' | 'savedCardIds' | 'customDecks' | 'dailyStreak'>,
  exportedAt = new Date().toISOString()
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
    storageVersion: 6,
    lessonProgress,
    srsProgress: source.srsProgress,
    savedCardIds: source.savedCardIds,
    customDecks: source.customDecks,
    dailyStreak: source.dailyStreak,
    settings: { theme: source.theme }
  }, exportedAt)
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
      lessons: [...catalog.lessons, ...CORE_80_20_LESSONS],
      contentErrors: catalog.errors,
      learnerPreferences: loadLearnerPreferences(),
      lessonProgress: {},
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: createEmptyDailyStreak(),

      setTheme: (theme) => set({ theme }),
      setCefrLevel: (currentCefrLevel) => set({ currentCefrLevel, activeLessonId: null }),
      updateLearnerPreferences: (partial) => set((state) => {
        const next: LearnerPreferences = {
          ...state.learnerPreferences,
          ...partial,
          testedOutLevels: partial.testedOutLevels ?? state.learnerPreferences.testedOutLevels
        }
        saveLearnerPreferences(next)
        return { learnerPreferences: next }
      }),
      recordTestOut: (level) => set((state) => {
        const testedOutLevels = state.learnerPreferences.testedOutLevels.includes(level)
          ? state.learnerPreferences.testedOutLevels
          : [...state.learnerPreferences.testedOutLevels, level]
        const next: LearnerPreferences = {
          ...state.learnerPreferences,
          testedOutLevels
        }
        saveLearnerPreferences(next)
        return { learnerPreferences: next }
      }),
      setActiveLessonId: (activeLessonId) => set({ activeLessonId }),
      setCurrentSection: (lessonId, currentSectionId) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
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
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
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
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
        return {
          lessonProgress: {
            ...state.lessonProgress,
            [lessonId]: { ...current, activeProcessEvidence, lastActivityAt: new Date().toISOString() }
          }
        }
      }),
      markExerciseCorrect: (lessonId, exerciseId) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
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
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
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
      recordCapabilityAttempt: (attempt, reviewIntervals) => set((state) => {
        const current = state.lessonProgress[attempt.lessonId] ?? createEmptyLessonProgress()
        const preserveActiveCycle = attempt.phase === 'review' && current.status === 'in-progress'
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
        if (attempt.phase === 'transfer') {
          next = {
            ...scheduleTransferReview(next, reviewIntervals, new Date(attempt.attemptedAt)),
            status: 'completed',
            activePhase: null
          }
        } else if (attempt.phase === 'review') {
          const passed = Object.values(attempt.rubric).every((rating) => rating === 'met')
          next = {
            ...applyReviewResult(next, passed, reviewIntervals, new Date(attempt.attemptedAt)),
            status: preserveActiveCycle ? 'in-progress' : 'completed',
            activePhase: preserveActiveCycle ? current.activePhase : null
          }
        }
        return { lessonProgress: { ...state.lessonProgress, [attempt.lessonId]: next } }
      }),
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
      restoreEnvelope: (envelope) => {
        allowPersistenceRecovery()
        set({
          theme: envelope.settings.theme,
          lessonProgress: envelope.lessonProgress,
          srsProgress: envelope.srsProgress,
          savedCardIds: envelope.savedCardIds,
          customDecks: envelope.customDecks,
          dailyStreak: envelope.dailyStreak,
          activeLessonId: null
        })
      },
      restartLesson: (lessonId) => set((state) => ({
        lessonProgress: {
          ...state.lessonProgress,
          [lessonId]: createEmptyLessonProgress()
        }
      })),
      startLessonRepeat: (lessonId) => set((state) => {
        const current = state.lessonProgress[lessonId] ?? createEmptyLessonProgress()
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
              lastActivityAt: new Date().toISOString()
            }
          }
        }
      }),
      resetProgress: () => {
        allowPersistenceRecovery()
        clearByokApiKey()
        resetLearnerPreferences()
        set({
          currentCefrLevel: null,
          activeLessonId: null,
          learnerPreferences: loadLearnerPreferences(),
          lessonProgress: {},
          srsProgress: {},
          savedCardIds: [],
          customDecks: [],
          dailyStreak: createEmptyDailyStreak()
        })
      }
    }),
    {
      name: 'language-learning-companion-storage-v3',
      version: 6,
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
        const validated = migratePersistedAppState(persisted, 6)
        if (!validated) throw new Error('Persisted app state is unsupported or invalid')
        migrationWriteAuthorized = migrated
        return { ...current, ...validated }
      },
      partialize: (state) => ({
        theme: state.theme,
        currentCefrLevel: state.currentCefrLevel,
        activeLessonId: state.activeLessonId,
        lessonProgress: state.lessonProgress,
        srsProgress: state.srsProgress,
        savedCardIds: state.savedCardIds,
        customDecks: state.customDecks,
        dailyStreak: state.dailyStreak
      })
    }
  )
)
