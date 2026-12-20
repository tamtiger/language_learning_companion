import { describe, expect, it } from 'vitest'
import type { AttemptEvidence, RubricState } from '@/domain/progress/progress'
import { formatRubricTrend, summarizeRubricByPhase } from '@/domain/progress/rubricTrend'

function attempt(partial: Partial<AttemptEvidence> & { phase: AttemptEvidence['phase']; rubric: Record<string, RubricState> }): AttemptEvidence {
  return {
    attemptId: `a-${Math.random()}`, lessonId: 'l', taskId: 't', capabilityId: 'workplace-communication',
    attemptedAt: '2026-12-16T09:00:00.000Z', durationSeconds: 60, wordCount: 50,
    independence: { usedVietnamese: false, usedTranslation: false, usedModelAnswer: false, usedHints: 0 } as never,
    completed: true, ...partial
  } as AttemptEvidence
}
const four = (met: number): Record<string, RubricState> => ({
  a: met > 0 ? 'met' : 'not-met', b: met > 1 ? 'met' : 'not-met', c: met > 2 ? 'met' : 'not-met', d: met > 3 ? 'met' : 'not-rated'
})

describe('summarizeRubricByPhase', () => {
  it('returns the met count over the criteria of the newest attempt of each phase', () => {
    const result = summarizeRubricByPhase([
      attempt({ phase: 'performance', rubric: four(1), attemptedAt: '2026-12-16T09:00:00.000Z' }),
      attempt({ phase: 'performance', rubric: four(2), attemptedAt: '2026-12-16T10:00:00.000Z' }),
      attempt({ phase: 'retry', rubric: four(3) }),
      attempt({ phase: 'transfer', rubric: four(4) })
    ], 't')
    expect(result.map(({ phase, met, total }) => [phase, met, total])).toEqual([['performance', 2, 4], ['retry', 3, 4], ['transfer', 4, 4]])
  })

  it('ignores other tasks and the baseline and review phases', () => {
    const result = summarizeRubricByPhase([
      attempt({ phase: 'performance', rubric: four(4), taskId: 'other' }),
      attempt({ phase: 'baseline', rubric: four(4) }),
      attempt({ phase: 'review', rubric: four(4) })
    ], 't')
    expect(result).toEqual([])
  })

  it('counts not-rated as not met and keeps only the phases that exist', () => {
    const result = summarizeRubricByPhase([attempt({ phase: 'retry', rubric: { a: 'not-rated', b: 'met' } })], 't')
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ phase: 'retry', met: 1, total: 2 })
  })

  it('formats the summary line in a fixed order and drops missing phases', () => {
    const summary = summarizeRubricByPhase([attempt({ phase: 'transfer', rubric: four(4) }), attempt({ phase: 'performance', rubric: four(2) })], 't')
    expect(formatRubricTrend(summary)).toBe('Lượt chính 2/4 · Tình huống mới 4/4')
    expect(formatRubricTrend([])).toBe('')
  })
})
