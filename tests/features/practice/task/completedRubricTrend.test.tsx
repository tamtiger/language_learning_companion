import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { createEmptyLessonProgress, type AttemptEvidence, type RubricState } from '@/domain/progress/progress'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { useAppStore } from '@/shared/hooks/useAppStore'

const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === 'workplace-ask-for-help-a2')
if (!lesson?.performanceTask) throw new Error('Fixture missing')
const task = lesson.performanceTask

const rubricWith = (met: number): Record<string, RubricState> =>
  Object.fromEntries(['a', 'b', 'c', 'd'].map((id, index) => [id, index < met ? 'met' : 'not-met']))

function attempt(phase: AttemptEvidence['phase'], met: number): AttemptEvidence {
  return {
    attemptId: `att-${phase}`, lessonId: lesson!.lessonId, taskId: task.id, capabilityId: lesson!.capabilities[0], phase,
    attemptedAt: '2026-12-16T09:00:00.000Z', durationSeconds: 90, wordCount: 50, rubric: rubricWith(met),
    independence: { usedVietnamese: false, usedTranslation: false, usedModelAnswer: false, usedHints: 0 } as never,
    completed: true
  } as AttemptEvidence
}

function renderCompleted(attempts: AttemptEvidence[]) {
  useAppStore.setState({
    lessonProgress: { [lesson!.lessonId]: { ...createEmptyLessonProgress(), status: 'completed', recentAttempts: attempts, attemptCount: attempts.length } }
  })
  return render(<CapabilityTask lesson={lesson!} task={task} />)
}

describe('completed mission shows the rubric per attempt', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('lists all three attempts in order', () => {
    renderCompleted([attempt('performance', 2), attempt('retry', 3), attempt('transfer', 4)])
    expect(screen.getByText(/Rubric theo lượt/).textContent).toContain('Lượt chính 2/4 · Làm lại 3/4 · Tình huống mới 4/4')
  })

  it('lists only the attempts that exist', () => {
    renderCompleted([attempt('performance', 2)])
    const text = screen.getByText(/Rubric theo lượt/).textContent ?? ''
    expect(text).toContain('Lượt chính 2/4')
    expect(text).not.toContain('Làm lại')
    expect(text).not.toContain('Tình huống mới')
  })

  it('shows nothing when there is no performance, retry or transfer attempt', () => {
    renderCompleted([attempt('baseline', 4)])
    expect(screen.queryByText(/Rubric theo lượt/)).toBeNull()
  })
})
