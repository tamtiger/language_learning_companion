import { beforeEach, describe, expect, it } from 'vitest'
import type { AttemptEvidence, EvidenceContract } from '@/domain/progress/progress'
import { localDateKey } from '@/domain/progress/srs'
import { useAppStore } from '@/shared/hooks/useAppStore'

const contract: EvidenceContract = {
  expectedLessonId: 'workplace-issue-update-b1',
  expectedTaskId: 'issue-update-task',
  expectedCapabilityId: 'workplace-communication',
  forbidVietnamese: true,
  forbidTranslation: true,
  forbidModelAnswer: true,
  maxHints: 0,
  maxPreparationSeconds: 60,
  requiredRubricIds: ['action'],
  timeLimitSeconds: 120,
  minWords: 20,
  maxWords: 120
}
const policy = { reviewIntervals: [1, 3, 7], contract }

function attempt(overrides: Partial<AttemptEvidence> = {}): AttemptEvidence {
  return {
    attemptId: `attempt-${Math.random()}`,
    lessonId: 'workplace-issue-update-b1',
    taskId: 'issue-update-task',
    capabilityId: 'workplace-communication',
    phase: 'baseline',
    attemptedAt: new Date(2026, 7, 18, 9, 0, 0).toISOString(),
    durationSeconds: 75,
    wordCount: 48,
    rubric: { action: 'met' },
    independence: { usedVietnamese: false, usedTranslation: false, usedModelAnswer: false, hintCount: 0, preparationSeconds: 22 },
    completed: true,
    ...overrides
  }
}

const streak = () => useAppStore.getState().dailyStreak

describe('daily streak from capability attempts', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('counts a baseline attempt as a study day on the local date of attemptedAt', () => {
    const a = attempt()
    useAppStore.getState().recordCapabilityAttempt(a, policy)
    const day = localDateKey(new Date(a.attemptedAt))
    expect(streak().currentDays).toBe(1)
    expect(streak().lastStudyDate).toBe(day)
    expect(streak().activeWeekDates).toContain(day)
  })

  it('keeps 1 for two attempts saved on the same local day', () => {
    useAppStore.getState().recordCapabilityAttempt(attempt(), policy)
    useAppStore.getState().recordCapabilityAttempt(attempt({ phase: 'performance', attemptedAt: new Date(2026, 7, 18, 20, 0, 0).toISOString() }), policy)
    expect(streak().currentDays).toBe(1)
  })

  it('moves to 2 for an attempt on the next local day', () => {
    useAppStore.getState().recordCapabilityAttempt(attempt(), policy)
    useAppStore.getState().recordCapabilityAttempt(attempt({ phase: 'performance', attemptedAt: new Date(2026, 7, 19, 9, 0, 0).toISOString() }), policy)
    expect(streak().currentDays).toBe(2)
  })

  it('still counts a transfer that does not qualify', () => {
    const assessment = useAppStore.getState().recordCapabilityAttempt(attempt({ phase: 'transfer', wordCount: 3 }), policy)
    expect(assessment?.qualifies).toBe(false)
    expect(streak().currentDays).toBe(1)
  })
})
