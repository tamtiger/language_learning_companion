import { z } from 'zod'
import { MOCK_PASS_THRESHOLD } from '../../domain/learning/interviewMock'
import { CAPABILITY_IDS, STORY_COMPETENCIES } from '../../content/schema'

const RubricStateSchema = z.enum(['met', 'not-met', 'not-rated'])

const AttemptProcessEvidenceV4Schema = z.object({
  perceptionPretestCorrect: z.number().int().nonnegative(),
  perceptionPretestTotal: z.number().int().nonnegative(),
  perceptionPosttestCorrect: z.number().int().nonnegative(),
  perceptionPosttestTotal: z.number().int().nonnegative(),
  perceptionTrainingCompleted: z.number().int().nonnegative(),
  availableVariantCount: z.number().int().nonnegative(),
  variabilityQualified: z.boolean(),
  shadowingStepIds: z.array(z.string().min(1)).max(10),
  listenedBack: z.boolean(),
  cueToSpeechStartMs: z.number().int().nonnegative().nullable(),
  interactionTurnIds: z.array(z.string().min(1)).max(10),
  optedOut: z.boolean()
}).strict()

const AttemptProcessEvidenceSchema = AttemptProcessEvidenceV4Schema.extend({
  listenBackChecklistCompleted: z.boolean()
}).strict()

const AttemptEvidenceV3Schema = z.object({
  attemptId: z.string().min(1),
  lessonId: z.string().min(1),
  taskId: z.string().min(1),
  capabilityId: z.enum(CAPABILITY_IDS),
  phase: z.enum(['baseline', 'performance', 'retry', 'transfer', 'review']),
  attemptedAt: z.string().datetime(),
  durationSeconds: z.number().int().positive(),
  wordCount: z.number().int().nonnegative().nullable(),
  rubric: z.record(RubricStateSchema),
  focusCriterionId: z.string().min(1).optional(),
  independence: z.object({
    usedVietnamese: z.boolean(),
    usedTranslation: z.boolean(),
    usedModelAnswer: z.boolean(),
    hintCount: z.number().int().nonnegative(),
    preparationSeconds: z.number().int().nonnegative()
  }).strict(),
  completed: z.boolean()
}).strict()

const AttemptEvidenceV4Schema = AttemptEvidenceV3Schema.extend({
  process: AttemptProcessEvidenceV4Schema.nullable().default(null)
}).strict()

const TransferReasonSchema = z.enum([
  'incomplete',
  'lesson-mismatch',
  'task-mismatch',
  'capability-mismatch',
  'rubric-mismatch',
  'rubric-not-rated',
  'rubric-gap',
  'used-vietnamese',
  'used-translation',
  'used-model-answer',
  'too-many-hints',
  'preparation-overtime',
  'too-short',
  'too-long',
  'overtime',
  'listen-back-missing',
  'interaction-incomplete'
])

const AttemptAssessmentSchema = z.object({
  qualifies: z.boolean(),
  reasons: z.array(TransferReasonSchema).max(20)
}).strict()

const AttemptEvidenceSchema = AttemptEvidenceV3Schema.extend({
  process: AttemptProcessEvidenceSchema.nullable().default(null),
  assessment: AttemptAssessmentSchema.optional(),
  contentRevision: z.string().min(1).max(64).optional()
}).strict()

const LessonProgressV3Schema = z.object({
  status: z.enum(['not-started', 'in-progress', 'completed']),
  currentSectionId: z.string().nullable(),
  completedSectionIds: z.array(z.string()),
  activePhase: z.enum(['input', 'performance', 'retry', 'transfer']).nullable(),
  completedExerciseIds: z.array(z.string()),
  attemptCount: z.number().int().nonnegative(),
  recentAttempts: z.array(AttemptEvidenceV3Schema).max(50),
  transferCompleted: z.boolean(),
  reviewStage: z.number().int().nonnegative(),
  nextReviewAt: z.string().datetime().nullable(),
  lastActivityAt: z.string().datetime().nullable()
}).strict()

const LessonProgressV4Schema = LessonProgressV3Schema.extend({
  recentAttempts: z.array(AttemptEvidenceV4Schema).max(50)
}).strict()

const LearningLoopStateSchema = z.object({
  stage: z.enum(['perception', 'pronunciation-cue', 'guided-shadowing', 'ready-for-performance']),
  pronunciationStatus: z.enum(['pending', 'recommended', 'completed', 'not-needed', 'unavailable']),
  requiredShadowingStepIds: z.array(z.string().min(1)).max(10),
  completedShadowingSteps: z.array(z.string().min(1)).max(10),
  perception: z.object({
    pretestCorrect: z.number().int().nonnegative(),
    pretestTotal: z.number().int().nonnegative(),
    trainingCompleted: z.number().int().nonnegative(),
    posttestCorrect: z.number().int().nonnegative(),
    posttestTotal: z.number().int().nonnegative(),
    diagnosticMissedItemIds: z.array(z.string().min(1)).max(50),
    availableVariantCount: z.number().int().nonnegative(),
    variabilityQualified: z.boolean(),
    optedOut: z.boolean()
  }).strict().nullable()
}).strict()

const InputProgressSchema = z.object({
  loop: LearningLoopStateSchema.optional(),
  perception: z.object({
    phase: z.enum(['pretest', 'training', 'posttest']),
    index: z.number().int().nonnegative(),
    pretestCorrect: z.number().int().nonnegative(),
    posttestCorrect: z.number().int().nonnegative(),
    missedItemIds: z.array(z.string().min(1)).max(50)
  }).strict().optional(),
  shadowingIndex: z.number().int().nonnegative().optional(),
  ladder: z.object({
    stage: z.enum(['read', 'extract', 'apply']),
    answers: z.record(z.string().min(1))
  }).strict().optional()
}).strict()

/** Lesson progress as stored by version 5 (before contentRevision). */
const LessonProgressV5Schema = LessonProgressV4Schema.extend({
  recentAttempts: z.array(AttemptEvidenceSchema).max(50),
  activeProcessEvidence: AttemptProcessEvidenceSchema.nullable(),
  inputProgress: InputProgressSchema.optional()
}).strict()

export const LessonProgressSchema = LessonProgressV5Schema.extend({
  contentRevision: z.number().int().positive()
}).strict()

const StoryEntrySchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1).max(60),
  competencyIds: z.array(z.enum(STORY_COMPETENCIES)).min(1).max(4),
  createdAt: z.string().datetime(),
  lastPracticedAt: z.string().datetime().nullable()
}).strict()

const StoryBankSchema = z.array(StoryEntrySchema).max(30).superRefine((stories, context) => {
  if (new Set(stories.map((story) => story.id)).size !== stories.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Story ids must be unique' })
  }
})

const ProgressEnvelopeV3Schema = z.object({
  storageVersion: z.literal(3),
  lessonProgress: z.record(LessonProgressV3Schema),
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict()
}).strict()

const ProgressEnvelopeV4Schema = z.object({
  storageVersion: z.literal(4),
  lessonProgress: z.record(LessonProgressV4Schema),
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict()
}).strict()

const ProgressEnvelopeV5Schema = z.object({
  storageVersion: z.literal(5),
  lessonProgress: z.record(LessonProgressV5Schema),
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict()
}).strict()

const ProgressBackupV3Schema = ProgressEnvelopeV3Schema.extend({
  exportedAt: z.string().datetime()
}).strict()

const ProgressBackupV4Schema = ProgressEnvelopeV4Schema.extend({
  exportedAt: z.string().datetime()
}).strict()

const ProgressBackupV5Schema = ProgressEnvelopeV5Schema.extend({
  exportedAt: z.string().datetime()
}).strict()

export const SrsCardStateSchema = z.object({
  box: z.number().int().nonnegative(),
  intervalDays: z.number().int().nonnegative(),
  easeFactor: z.number().min(1.3).max(3.0),
  lapses: z.number().int().nonnegative(),
  lastReviewedAt: z.string().datetime(),
  nextReviewAt: z.string().datetime()
}).strict()

export const CustomDeckCardSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1)
}).strict()

export const CustomDeckSchema = z.object({
  deckId: z.string().min(1),
  name: z.string().min(1),
  createdAt: z.string().datetime(),
  cards: z.array(CustomDeckCardSchema)
}).strict()

export const DailyStreakSchema = z.object({
  currentDays: z.number().int().nonnegative(),
  lastStudyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  activeWeekDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
}).strict()

/** Version 6 written by the study-loop build: content revisions and a story bank, no SRS. */
const ProgressEnvelopeV6Schema = z.object({
  storageVersion: z.literal(6),
  lessonProgress: z.record(LessonProgressSchema),
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict(),
  storyBank: StoryBankSchema
}).strict()

/** Version 6 written by the fast-acquisition build: SRS, decks and streak, no content revisions. */
const ProgressEnvelopeV6SrsSchema = z.object({
  storageVersion: z.literal(6),
  lessonProgress: z.record(LessonProgressV5Schema),
  srsProgress: z.record(SrsCardStateSchema),
  savedCardIds: z.array(z.string().min(1)),
  customDecks: z.array(CustomDeckSchema),
  dailyStreak: DailyStreakSchema,
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict()
}).strict()

const ProgressBackupV6Schema = z.union([
  ProgressEnvelopeV6Schema.extend({ exportedAt: z.string().datetime() }).strict(),
  ProgressEnvelopeV6SrsSchema.extend({ exportedAt: z.string().datetime() }).strict()
])

/** Phút học thật theo ngày địa phương; trường tùy chọn của version 7, mặc định rỗng. */
export const StudyLogSchema = z.record(
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  z.number().int().min(0).max(1440)
)

const MAX_MOCK_DURATION_SEC = 3 * 60 * 60

/** Kết quả mock cổng T7: chỉ metadata, không lưu nội dung trả lời hay audio. */
export const InterviewMockSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(['star-20', 'design-10']),
  at: z.string().datetime(),
  durationSec: z.number().int().min(0).max(MAX_MOCK_DURATION_SEC),
  rubricTotal: z.number().int().nonnegative(),
  rubricMax: z.number().int().positive(),
  passed: z.boolean(),
  recorded: z.boolean()
}).strict().superRefine((mock, context) => {
  if (mock.rubricTotal > mock.rubricMax) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['rubricTotal'], message: 'rubricTotal must not exceed rubricMax' })
  }
  if (mock.passed !== mock.rubricTotal >= MOCK_PASS_THRESHOLD) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['passed'], message: `passed must equal rubricTotal >= ${MOCK_PASS_THRESHOLD}` })
  }
})

export const InterviewMocksSchema = z.array(InterviewMockSchema).max(100)

export const CURRENT_STORAGE_VERSION = 7

export const ProgressEnvelopeSchema = z.object({
  storageVersion: z.literal(CURRENT_STORAGE_VERSION),
  lessonProgress: z.record(LessonProgressSchema),
  settings: z.object({ theme: z.enum(['dark', 'light']) }).strict(),
  storyBank: StoryBankSchema,
  srsProgress: z.record(SrsCardStateSchema),
  savedCardIds: z.array(z.string().min(1)),
  customDecks: z.array(CustomDeckSchema),
  dailyStreak: DailyStreakSchema,
  studyLog: StudyLogSchema.default({}),
  interviewMocks: InterviewMocksSchema.default([])
}).strict()

const WeekStartSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u).refine((value) => {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}, 'weekStart must be a real calendar date')

/** Optional, informational summary of the current week; never read back into the app state. */
export const WeeklySummarySchema = z.object({
  weekStart: WeekStartSchema,
  studyMinutes: z.number().int().nonnegative(),
  starStories: z.number().int().nonnegative()
}).strict()

export const ProgressBackupSchema = ProgressEnvelopeSchema.extend({
  exportedAt: z.string().datetime(),
  weeklySummary: WeeklySummarySchema.optional()
}).strict()

export type ProgressEnvelope = z.infer<typeof ProgressEnvelopeSchema>
export type ProgressBackup = z.infer<typeof ProgressBackupSchema>
export type BackupParseResult =
  | { success: true; data: ProgressBackup }
  | { success: false; error: string }
export type EnvelopeMigrationResult =
  | { success: true; data: ProgressEnvelope }
  | { success: false; error: string }

function formatZodError(error: z.ZodError): string {
  return error.errors
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('\n')
}

function emptySrsFields() {
  return {
    srsProgress: {},
    savedCardIds: [],
    customDecks: [],
    dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] }
  }
}

/** Version 7 adds content revision and story bank (v6 study app) next to SRS, decks and streak (v6 fast-acquisition build). */
function migrateV5Envelope(legacy: z.infer<typeof ProgressEnvelopeV5Schema>): ProgressEnvelope {
  return ProgressEnvelopeSchema.parse({
    storageVersion: CURRENT_STORAGE_VERSION,
    settings: legacy.settings,
    storyBank: [],
    lessonProgress: Object.fromEntries(
      Object.entries(legacy.lessonProgress).map(([lessonId, progress]) => [lessonId, { ...progress, contentRevision: 1 }])
    ),
    ...emptySrsFields()
  })
}

/** Version 6 with a story bank and content revisions: gains the empty SRS fields. */
function migrateV6Envelope(legacy: z.infer<typeof ProgressEnvelopeV6Schema>): ProgressEnvelope {
  return ProgressEnvelopeSchema.parse({ ...legacy, storageVersion: CURRENT_STORAGE_VERSION, ...emptySrsFields() })
}

/** Version 6 with SRS, decks and streak: gains content revisions and an empty story bank. */
function migrateV6SrsEnvelope(legacy: z.infer<typeof ProgressEnvelopeV6SrsSchema>): ProgressEnvelope {
  return ProgressEnvelopeSchema.parse({
    storageVersion: CURRENT_STORAGE_VERSION,
    settings: legacy.settings,
    storyBank: [],
    lessonProgress: Object.fromEntries(
      Object.entries(legacy.lessonProgress).map(([lessonId, progress]) => [lessonId, { ...progress, contentRevision: 1 }])
    ),
    srsProgress: legacy.srsProgress,
    savedCardIds: legacy.savedCardIds,
    customDecks: legacy.customDecks,
    dailyStreak: legacy.dailyStreak
  })
}

function migrateV3Envelope(legacy: z.infer<typeof ProgressEnvelopeV3Schema>): ProgressEnvelope {
  return migrateV5Envelope(ProgressEnvelopeV5Schema.parse({
    storageVersion: 5,
    settings: legacy.settings,
    lessonProgress: Object.fromEntries(
      Object.entries(legacy.lessonProgress).map(([lessonId, progress]) => [
        lessonId,
        {
          ...progress,
          activeProcessEvidence: null,
          recentAttempts: progress.recentAttempts.map((attempt) => ({ ...attempt, process: null }))
        }
      ])
    )
  }))
}

function migrateV4Envelope(legacy: z.infer<typeof ProgressEnvelopeV4Schema>): ProgressEnvelope {
  return migrateV5Envelope(ProgressEnvelopeV5Schema.parse({
    storageVersion: 5,
    settings: legacy.settings,
    lessonProgress: Object.fromEntries(
      Object.entries(legacy.lessonProgress).map(([lessonId, progress]) => [
        lessonId,
        {
          ...progress,
          activeProcessEvidence: null,
          recentAttempts: progress.recentAttempts.map((attempt) => ({
            ...attempt,
            process: attempt.process
              ? { ...attempt.process, listenBackChecklistCompleted: false }
              : null
          }))
        }
      ])
    )
  }))
}

/**
 * Canonical, strict migration entry point for both backup files and Zustand state.
 * Unsupported, future, and malformed envelopes are rejected without partial recovery.
 */
export function migrateProgressEnvelope(input: unknown): EnvelopeMigrationResult {
  try {
    const versionResult = z.object({ storageVersion: z.number().int() }).passthrough().safeParse(input)
    if (!versionResult.success) {
      return { success: false, error: formatZodError(versionResult.error) }
    }

    if (versionResult.data.storageVersion === CURRENT_STORAGE_VERSION) {
      const result = ProgressEnvelopeSchema.safeParse(input)
      return result.success
        ? { success: true, data: result.data }
        : { success: false, error: formatZodError(result.error) }
    }
    if (versionResult.data.storageVersion === 6) {
      // Two builds both wrote "6"; the story bank tells them apart.
      const hasStoryBank = typeof input === 'object' && input !== null && 'storyBank' in input
      if (hasStoryBank) {
        const result = ProgressEnvelopeV6Schema.safeParse(input)
        return result.success
          ? { success: true, data: migrateV6Envelope(result.data) }
          : { success: false, error: formatZodError(result.error) }
      }
      const result = ProgressEnvelopeV6SrsSchema.safeParse(input)
      return result.success
        ? { success: true, data: migrateV6SrsEnvelope(result.data) }
        : { success: false, error: formatZodError(result.error) }
    }
    if (versionResult.data.storageVersion === 5) {
      const result = ProgressEnvelopeV5Schema.safeParse(input)
      return result.success
        ? { success: true, data: migrateV5Envelope(result.data) }
        : { success: false, error: formatZodError(result.error) }
    }
    if (versionResult.data.storageVersion === 4) {
      const result = ProgressEnvelopeV4Schema.safeParse(input)
      return result.success
        ? { success: true, data: migrateV4Envelope(result.data) }
        : { success: false, error: formatZodError(result.error) }
    }
    if (versionResult.data.storageVersion === 3) {
      const result = ProgressEnvelopeV3Schema.safeParse(input)
      return result.success
        ? { success: true, data: migrateV3Envelope(result.data) }
        : { success: false, error: formatZodError(result.error) }
    }

    return {
      success: false,
      error: `storageVersion: Unsupported storage version ${versionResult.data.storageVersion}`
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) }
  }
}

export function createBackup(
  envelope: ProgressEnvelope,
  exportedAt = new Date().toISOString(),
  weeklySummary?: z.infer<typeof WeeklySummarySchema>
): ProgressBackup {
  return ProgressBackupSchema.parse({ ...envelope, exportedAt, ...(weeklySummary ? { weeklySummary } : {}) })
}

export function serializeBackup(backup: ProgressBackup): string {
  return JSON.stringify(ProgressBackupSchema.parse(backup), null, 2)
}

export function parseBackup(input: unknown): BackupParseResult {
  try {
    const candidate: unknown = typeof input === 'string' ? JSON.parse(input) : input
    const versionResult = z.object({ storageVersion: z.number().int() }).passthrough().safeParse(candidate)
    if (!versionResult.success) return { success: false, error: formatZodError(versionResult.error) }

    const backupResult = versionResult.data.storageVersion === CURRENT_STORAGE_VERSION
      ? ProgressBackupSchema.safeParse(candidate)
      : versionResult.data.storageVersion === 6
        ? ProgressBackupV6Schema.safeParse(candidate)
        : versionResult.data.storageVersion === 5
          ? ProgressBackupV5Schema.safeParse(candidate)
          : versionResult.data.storageVersion === 4
            ? ProgressBackupV4Schema.safeParse(candidate)
            : versionResult.data.storageVersion === 3
              ? ProgressBackupV3Schema.safeParse(candidate)
              : null
    if (!backupResult) {
      return {
        success: false,
        error: `storageVersion: Unsupported storage version ${versionResult.data.storageVersion}`
      }
    }
    if (!backupResult.success) {
      return { success: false, error: formatZodError(backupResult.error) }
    }

    const { exportedAt, ...rest } = backupResult.data
    const { weeklySummary, ...envelope } = rest as typeof rest & { weeklySummary?: z.infer<typeof WeeklySummarySchema> }
    const migrated = migrateProgressEnvelope(envelope)
    if (!migrated.success) return migrated
    return {
      success: true,
      data: ProgressBackupSchema.parse({ ...migrated.data, exportedAt, ...(weeklySummary ? { weeklySummary } : {}) })
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) }
  }
}
