import { describe, expect, it } from 'vitest'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import {
  ProgressEnvelopeSchema,
  createBackup,
  migrateProgressEnvelope,
  parseBackup,
  serializeBackup
} from '@/infrastructure/storage/progressStorage'

function measuredAttempt() {
  return {
    attemptId: 'retry-1',
    lessonId: 'mission',
    taskId: 'task',
    capabilityId: 'workplace-communication' as const,
    phase: 'retry' as const,
    attemptedAt: '2026-08-18T09:00:00.000Z',
    durationSeconds: 60,
    wordCount: 42,
    rubric: { clarity: 'met' as const },
    focusCriterionId: 'clarity',
    independence: {
      usedVietnamese: false,
      usedTranslation: false,
      usedModelAnswer: false,
      hintCount: 0,
      preparationSeconds: 18
    },
    process: null,
    completed: true
  }
}

describe('progress storage v7', () => {
  it('rejects v2 and migrates a valid v3 backup into v7 without learner output', () => {
    expect(ProgressEnvelopeSchema.safeParse({
      storageVersion: 2,
      lessonProgress: {},
      settings: { theme: 'dark' }
    }).success).toBe(false)

    const legacyAttempt = measuredAttempt() as Record<string, unknown>
    delete legacyAttempt.process
    const legacyProgress = structuredClone(createEmptyLessonProgress()) as unknown as Record<string, unknown>
    delete legacyProgress.activeProcessEvidence
    delete legacyProgress.contentRevision
    const legacy = {
      storageVersion: 3,
      exportedAt: '2026-08-18T10:00:00.000Z',
      lessonProgress: {
        mission: { ...legacyProgress, attemptCount: 1, recentAttempts: [legacyAttempt] }
      },
      settings: { theme: 'dark' }
    }
    const migrated = parseBackup(legacy)
    expect(migrated.success).toBe(true)
    if (migrated.success) {
      expect(migrated.data.storageVersion).toBe(7)
      expect(migrated.data.lessonProgress.mission.recentAttempts[0].process).toBeNull()
      expect(migrated.data.savedCardIds).toEqual([])
      expect(migrated.data.customDecks).toEqual([])
      expect(migrated.data.dailyStreak.currentDays).toBe(0)
    }
  })

  it('requires measured metadata and durable phase/exercise progress', () => {
    const progress = {
      ...createEmptyLessonProgress(),
      status: 'in-progress' as const,
      activePhase: 'retry' as const,
      completedExerciseIds: ['exercise-1'],
      attemptCount: 1,
      recentAttempts: [measuredAttempt()]
    }
    const result = ProgressEnvelopeSchema.safeParse({
      storageVersion: 7,
      lessonProgress: { mission: progress },
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
      settings: { theme: 'dark' },
      storyBank: []
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.lessonProgress.mission.activePhase).toBe('retry')
      expect(result.data.lessonProgress.mission.recentAttempts[0].wordCount).toBe(42)
    }

    const missingWordCount = structuredClone(result.success ? result.data : {}) as Record<string, any>
    delete missingWordCount.lessonProgress.mission.recentAttempts[0].wordCount
    expect(ProgressEnvelopeSchema.safeParse(missingWordCount).success).toBe(false)
  })

  it('exports only strict allowlisted metadata including SRS and custom decks', () => {
    const envelope = ProgressEnvelopeSchema.parse({
      storageVersion: 7,
      lessonProgress: {
        mission: {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [measuredAttempt()]
        }
      },
      srsProgress: {
        'chunk:mission:c1': {
          box: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          lapses: 0,
          lastReviewedAt: '2026-11-28T08:00:00.000Z',
          nextReviewAt: '2026-11-29T08:00:00.000Z'
        }
      },
      savedCardIds: ['chunk:mission:c1'],
      customDecks: [{
        deckId: 'deck-1',
        name: 'Daily verbs',
        createdAt: '2026-11-28T08:00:00.000Z',
        cards: [{ id: 'custom:deck-1:1', front: 'roll back', back: 'khôi phục lại' }]
      }],
      dailyStreak: {
        currentDays: 1,
        lastStudyDate: '2026-11-28',
        activeWeekDates: ['2026-11-28']
      },
      settings: { theme: 'dark' },
      storyBank: []
    })
    const backup = createBackup(envelope, '2026-08-18T10:00:00.000Z')
    const serialized = serializeBackup(backup)
    expect(serialized).not.toMatch(/audio|blob|transcript|responseText|legacy-unknown/i)
    expect(parseBackup(serialized)).toEqual({ success: true, data: backup })

    const unsafe = JSON.parse(serialized) as Record<string, unknown>
    unsafe.responseText = 'private learner output'
    expect(parseBackup(unsafe).success).toBe(false)
  })

  it('accepts measured process metadata and rejects learner media fields', () => {
    const process = {
      perceptionPretestCorrect: 2,
      perceptionPretestTotal: 4,
      perceptionPosttestCorrect: 4,
      perceptionPosttestTotal: 4,
      perceptionTrainingCompleted: 6,
      availableVariantCount: 1,
      variabilityQualified: false,
      shadowingStepIds: ['listen', 'chunk-shadow', 'full-shadow', 'delayed-imitation', 'variation'],
      listenedBack: true,
      listenBackChecklistCompleted: true,
      cueToSpeechStartMs: 3200,
      interactionTurnIds: ['clarify', 'repair'],
      optedOut: false
    }
    const attempt = { ...measuredAttempt(), process }
    const valid = ProgressEnvelopeSchema.safeParse({
      storageVersion: 7,
      lessonProgress: {
        mission: { ...createEmptyLessonProgress(), attemptCount: 1, recentAttempts: [attempt] }
      },
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
      settings: { theme: 'dark' },
      storyBank: []
    })
    expect(valid.success).toBe(true)

    const unsafe = structuredClone(attempt) as Record<string, unknown>
    unsafe.audioUrl = 'blob:private-recording'
    expect(ProgressEnvelopeSchema.safeParse({
      storageVersion: 7,
      lessonProgress: {
        mission: { ...createEmptyLessonProgress(), attemptCount: 1, recentAttempts: [unsafe] }
      },
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
      settings: { theme: 'dark' },
      storyBank: []
    }).success).toBe(false)
  })

  it('migrates v4 and v5 backups into v7 cleanly', () => {
    const legacyProcess = {
      perceptionPretestCorrect: 2,
      perceptionPretestTotal: 4,
      perceptionPosttestCorrect: 3,
      perceptionPosttestTotal: 4,
      perceptionTrainingCompleted: 6,
      availableVariantCount: 2,
      variabilityQualified: false,
      shadowingStepIds: ['listen'],
      listenedBack: true,
      cueToSpeechStartMs: 1200,
      interactionTurnIds: ['clarify'],
      optedOut: false
    }
    const legacyProgress = structuredClone(createEmptyLessonProgress()) as unknown as Record<string, unknown>
    delete legacyProgress.activeProcessEvidence
    delete legacyProgress.contentRevision
    const legacyV4 = {
      storageVersion: 4,
      exportedAt: '2026-08-18T10:00:00.000Z',
      lessonProgress: {
        mission: {
          ...legacyProgress,
          attemptCount: 1,
          recentAttempts: [{ ...measuredAttempt(), process: legacyProcess }]
        }
      },
      settings: { theme: 'dark' }
    }
    const migratedV4 = parseBackup(legacyV4)
    expect(migratedV4.success).toBe(true)
    if (migratedV4.success) {
      expect(migratedV4.data.storageVersion).toBe(7)
      expect(migratedV4.data.lessonProgress.mission.activeProcessEvidence).toBeNull()
      expect(migratedV4.data.lessonProgress.mission.recentAttempts[0].process?.listenBackChecklistCompleted).toBe(false)
    }

    const { contentRevision: _revision, ...v5Progress } = createEmptyLessonProgress()
    const legacyV5 = {
      storageVersion: 5,
      exportedAt: '2026-08-28T10:00:00.000Z',
      lessonProgress: {
        mission: {
          ...v5Progress,
          attemptCount: 1,
          recentAttempts: [measuredAttempt()]
        }
      },
      settings: { theme: 'light' }
    }
    const migratedV5 = parseBackup(legacyV5)
    expect(migratedV5.success).toBe(true)
    if (migratedV5.success) {
      expect(migratedV5.data.storageVersion).toBe(7)
      expect(migratedV5.data.settings.theme).toBe('light')
      expect(migratedV5.data.savedCardIds).toEqual([])
    }
  })

  it('uses the same strict envelope migration for persisted state and rejects malformed or future data', () => {
    const legacyProcess = {
      perceptionPretestCorrect: 1,
      perceptionPretestTotal: 2,
      perceptionPosttestCorrect: 2,
      perceptionPosttestTotal: 2,
      perceptionTrainingCompleted: 3,
      availableVariantCount: 1,
      variabilityQualified: false,
      shadowingStepIds: ['listen'],
      listenedBack: true,
      cueToSpeechStartMs: null,
      interactionTurnIds: [],
      optedOut: false
    }
    const legacyProgress = structuredClone(createEmptyLessonProgress()) as unknown as Record<string, unknown>
    delete legacyProgress.activeProcessEvidence
    delete legacyProgress.contentRevision

    const migrated = migrateProgressEnvelope({
      storageVersion: 4,
      lessonProgress: {
        mission: {
          ...legacyProgress,
          attemptCount: 1,
          recentAttempts: [{ ...measuredAttempt(), process: legacyProcess }]
        }
      },
      settings: { theme: 'light' }
    })

    expect(migrated.success).toBe(true)
    if (migrated.success) {
      expect(migrated.data.storageVersion).toBe(7)
      expect(migrated.data.lessonProgress.mission.activeProcessEvidence).toBeNull()
      expect(migrated.data.lessonProgress.mission.recentAttempts[0].process?.listenBackChecklistCompleted).toBe(false)
      expect(() => createBackup(migrated.data, '2026-08-18T10:00:00.000Z')).not.toThrow()
    }

    expect(migrateProgressEnvelope({
      storageVersion: 7,
      lessonProgress: { mission: { status: 'completed' } },
      srsProgress: {},
      savedCardIds: [],
      customDecks: [],
      dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
      settings: { theme: 'dark' },
      storyBank: []
    }).success).toBe(false)
    expect(migrateProgressEnvelope({
      storageVersion: 8,
      lessonProgress: {},
      settings: { theme: 'dark' },
      storyBank: []
    }).success).toBe(false)
  })
})
