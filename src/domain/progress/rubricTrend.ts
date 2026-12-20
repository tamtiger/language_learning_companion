import type { AttemptEvidence } from './progress'

export type TrendPhase = 'performance' | 'retry' | 'transfer'

export interface RubricPhaseSummary {
  phase: TrendPhase
  label: string
  met: number
  total: number
}

const PHASES: ReadonlyArray<{ phase: TrendPhase; label: string }> = [
  { phase: 'performance', label: 'Lượt chính' },
  { phase: 'retry', label: 'Làm lại' },
  { phase: 'transfer', label: 'Tình huống mới' }
]

/** Self-rated criteria met in the newest attempt of each phase of one task; a phase with no attempt is omitted. */
export function summarizeRubricByPhase(attempts: readonly AttemptEvidence[], taskId: string): RubricPhaseSummary[] {
  return PHASES.flatMap(({ phase, label }) => {
    const newest = attempts
      .filter((attempt) => attempt.taskId === taskId && attempt.phase === phase)
      .reduce<AttemptEvidence | null>((best, attempt) => (!best || attempt.attemptedAt >= best.attemptedAt ? attempt : best), null)
    if (!newest) return []
    const states = Object.values(newest.rubric)
    return [{ phase, label, met: states.filter((state) => state === 'met').length, total: states.length }]
  })
}

export function formatRubricTrend(summary: readonly RubricPhaseSummary[]): string {
  return summary.map((item) => `${item.label} ${item.met}/${item.total}`).join(' · ')
}
