import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { getBundledCatalog } from '@/content/catalog'
import { buildEvidenceContract, contractRevision } from '@/domain/progress/evidenceContract'
import {
  assessTransfer,
  createEmptyLessonProgress,
  type AttemptEvidence
} from '@/domain/progress/progress'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { ProgressPage } from '@/features/progress/ProgressPage'

function evidence(
  attemptId: string,
  phase: AttemptEvidence['phase'],
  rubric: AttemptEvidence['rubric'],
  hintCount = 0,
  preparationSeconds = 30
): AttemptEvidence {
  return {
    attemptId,
    lessonId: 'workplace-issue-update-b1',
    taskId: 'issue-update-task',
    capabilityId: 'workplace-communication',
    phase,
    attemptedAt: '2026-08-18T08:00:00.000Z',
    durationSeconds: 60,
    wordCount: 100,
    rubric,
    independence: {
      usedVietnamese: false,
      usedTranslation: false,
      usedModelAnswer: false,
      hintCount,
      preparationSeconds
    },
    completed: true
  }
}

const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === 'workplace-issue-update-b1')
if (!lesson) throw new Error('Fixture lesson missing')
const currentContract = buildEvidenceContract(lesson)

/** Stores the assessment the way recordCapabilityAttempt does, against the lesson contract at save time. */
function assessed(attempt: AttemptEvidence): AttemptEvidence {
  return {
    ...attempt,
    assessment: assessTransfer(attempt, currentContract),
    contentRevision: contractRevision(currentContract)
  }
}

describe('capability progress evidence', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('separates transfer attempts from qualifying transfers', () => {
    const recentAttempts = [
      evidence('retry', 'retry', { 'evidence-boundary': 'met', impact: 'met', action: 'met' }),
      evidence('transfer-gap', 'transfer', { 'evidence-boundary': 'met', impact: 'not-met', action: 'met' }, 0, 91),
      evidence('transfer-pass', 'transfer', { 'evidence-boundary': 'met', impact: 'met', action: 'met' }, 1),
      { ...evidence('wrong-task', 'transfer', { 'evidence-boundary': 'met', impact: 'met', action: 'met' }), taskId: 'wrong-task' }
    ]
    useAppStore.setState({
      lessonProgress: {
        'workplace-issue-update-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 75,
          recentAttempts: recentAttempts.map(assessed)
        }
      }
    })

    render(<ProgressPage />)

    const card = screen.getByRole('heading', { name: /giao tiếp công việc/i })
      .closest('article')
    if (!card) throw new Error('Capability card missing')
    const scope = within(card)
    expect(scope.getByText('Attempts').nextElementSibling?.textContent).toBe('75')
    expect(scope.getByText('Transfer gần đây').nextElementSibling?.textContent).toBe('3')
    expect(scope.getByText('Transfer đạt gần đây').nextElementSibling?.textContent).toBe('1')
    expect(scope.getByText(/còn tiêu chí rubric chưa đạt/i)).toBeTruthy()
    expect(scope.getByText(/không thuộc đúng task/i)).toBeTruthy()
    expect(scope.getByText(/vượt thời gian chuẩn bị/i)).toBeTruthy()
    expect(scope.getAllByText(/60s · 100 từ/i)).toHaveLength(3)
  })

  it('attributes transfers by the lesson capability and rejects a mismatched claim', () => {
    useAppStore.setState({
      lessonProgress: {
        'workplace-issue-update-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [assessed({
            ...evidence('wrong-capability', 'transfer', {
              'evidence-boundary': 'met', impact: 'met', action: 'met'
            }),
            capabilityId: 'technical-reading'
          })]
        }
      }
    })

    render(<ProgressPage />)

    const actualCapabilityCard = screen.getByRole('heading', { name: /giao tiếp công việc/i })
      .closest('article')
    if (!actualCapabilityCard) throw new Error('Actual capability card missing')
    const actualScope = within(actualCapabilityCard)
    expect(actualScope.getByText('Transfer gần đây').nextElementSibling?.textContent).toBe('1')
    expect(actualScope.getByText('Transfer đạt gần đây').nextElementSibling?.textContent).toBe('0')
    expect(actualScope.getByText(/không thuộc đúng capability/i)).toBeTruthy()

    const fakeCapabilityCard = screen.getByRole('heading', { name: /đọc tài liệu kỹ thuật/i })
      .closest('article')
    if (!fakeCapabilityCard) throw new Error('Fake capability card missing')
    const fakeScope = within(fakeCapabilityCard)
    expect(fakeScope.getByText('Transfer gần đây').nextElementSibling?.textContent).toBe('0')
    expect(fakeScope.getByText('Transfer đạt gần đây').nextElementSibling?.textContent).toBe('0')
  })

  it('keeps the stored result when the lesson contract later becomes stricter', () => {
    const passing = assessed(evidence('old-pass', 'transfer', { 'evidence-boundary': 'met', impact: 'met', action: 'met' }))
    expect(passing.assessment?.qualifies).toBe(true)
    useAppStore.setState({
      lessonProgress: {
        'workplace-issue-update-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [{ ...passing, contentRevision: 'c1-00000000' }]
        }
      }
    })

    render(<ProgressPage />)

    const card = screen.getByRole('heading', { name: /giao tiếp công việc/i }).closest('article')
    if (!card) throw new Error('Capability card missing')
    const scope = within(card)
    expect(scope.getByText('Transfer đạt gần đây').nextElementSibling?.textContent).toBe('1')
    expect(scope.getByText(/đạt hợp đồng/i)).toBeTruthy()
    expect(scope.getByText(/bài đã đổi sau lượt này/i)).toBeTruthy()
  })

  it('shows legacy attempts without an assessment as unassessed and does not count them as passed', () => {
    useAppStore.setState({
      lessonProgress: {
        'workplace-issue-update-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [evidence('legacy', 'transfer', { 'evidence-boundary': 'met', impact: 'met', action: 'met' })]
        }
      }
    })

    render(<ProgressPage />)

    const card = screen.getByRole('heading', { name: /giao tiếp công việc/i }).closest('article')
    if (!card) throw new Error('Capability card missing')
    const scope = within(card)
    expect(scope.getByText('Transfer gần đây').nextElementSibling?.textContent).toBe('1')
    expect(scope.getByText('Transfer đạt gần đây').nextElementSibling?.textContent).toBe('0')
    expect(scope.getByText(/chưa có đánh giá/i)).toBeTruthy()
  })
})

describe('ProgressPage listening and long reading', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows how many listening and long reading lessons are finished and how many questions are answered', () => {
    const lessons = useAppStore.getState().lessons
    const listening = lessons.find((item) => item.sections.some((section) => section.type === 'listening-source'))
    const reading = lessons.find((item) => item.sections.some((section) => section.type === 'long-reading'))
    if (!listening || !reading) throw new Error('Catalog needs a listening and a long reading lesson')
    useAppStore.setState({
      lessonProgress: {
        [listening.lessonId]: { ...createEmptyLessonProgress(), status: 'completed', completedExerciseIds: ['gist-1'] }
      }
    })
    render(<ProgressPage />)

    const block = screen.getByRole('region', { name: /nghe và đọc dài/i })
    const listeningItem = within(block).getByRole('listitem', { name: listening.title })
    expect(within(listeningItem).getByText(/đã hoàn thành/i)).toBeTruthy()
    const readingItem = within(block).getByRole('listitem', { name: reading.title })
    expect(within(readingItem).getByText(/chưa bắt đầu/i)).toBeTruthy()
    expect(within(block).getByText(/bài nghe: 1\/\d+ đã hoàn thành/i)).toBeTruthy()
  })

  it('uses natural Vietnamese labels and distinguishes short spoken duration from short written word count', () => {
    useAppStore.setState({
      lessonProgress: {
        'daily-standup-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [{
            attemptId: 'spoken-short',
            lessonId: 'daily-standup-b1',
            taskId: 'daily-standup-spoken-task',
            capabilityId: 'international-meetings',
            phase: 'transfer',
            attemptedAt: '2026-08-18T08:00:00.000Z',
            durationSeconds: 5,
            wordCount: null,
            rubric: { structure: 'met', specificity: 'met', actionability: 'met' },
            independence: {
              usedVietnamese: false,
              usedTranslation: false,
              usedModelAnswer: false,
              hintCount: 0,
              preparationSeconds: 10
            },
            process: null,
            assessment: { qualifies: false, reasons: ['too-short'] },
            completed: true
          }]
        },
        'workplace-issue-update-b1': {
          ...createEmptyLessonProgress(),
          attemptCount: 1,
          recentAttempts: [{
            ...evidence('written-short', 'transfer', { 'evidence-boundary': 'met', impact: 'met', action: 'met' }),
            wordCount: 12,
            assessment: { qualifies: false, reasons: ['too-short'] }
          }]
        }
      }
    })

    render(<ProgressPage />)

    expect(screen.getByText(/bằng chứng thực hành/i)).toBeTruthy()
    expect(screen.queryByText(/observed evidence/i)).toBeNull()
    expect(screen.getByText(/thời lượng nói ngắn hơn yêu cầu/i)).toBeTruthy()
    expect(screen.getByText(/bài viết ngắn hơn yêu cầu/i)).toBeTruthy()
  })
})