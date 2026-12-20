import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AttemptEvidence, EvidenceContract } from '@/domain/progress/progress'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const NOW = new Date(2026, 11, 16, 12, 0, 0)
const contract: EvidenceContract = {
  expectedLessonId: 'workplace-ask-for-help-a2',
  expectedTaskId: 'ask-task',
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
const baseline: AttemptEvidence = {
  attemptId: 'a-1',
  lessonId: 'workplace-ask-for-help-a2',
  taskId: 'ask-task',
  capabilityId: 'workplace-communication',
  phase: 'baseline',
  attemptedAt: NOW.toISOString(),
  durationSeconds: 60,
  wordCount: 45,
  rubric: { action: 'met' },
  independence: { usedVietnamese: false, usedTranslation: false, usedModelAnswer: false, hintCount: 0, preparationSeconds: 10 },
  completed: true
}

describe('Today streak after saving a practice attempt', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    useAppStore.getState().resetProgress()
  })
  afterEach(() => vi.useRealTimers())

  it('shows 1 day instead of 0 once a baseline attempt is saved', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    expect(screen.getByText(/0 ngày liên tiếp/)).toBeTruthy()
    act(() => { useAppStore.getState().recordCapabilityAttempt(baseline, { reviewIntervals: [1, 3, 7], contract }) })
    expect(screen.getByText(/1 ngày liên tiếp/)).toBeTruthy()
    expect(screen.queryByText(/0 ngày liên tiếp/)).toBeNull()
  })
})
