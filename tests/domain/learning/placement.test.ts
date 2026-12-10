import { describe, expect, it } from 'vitest'
import { CORE_80_20_LESSONS } from '@/content/core8020Track'
import {
  PLACEMENT_QUESTIONS,
  TEST_OUT_EXAMS,
  evaluateQuickPlacement,
  evaluateTestOut
} from '@/domain/learning/placement'

describe('placement and non-locking test-out domain', () => {
  it('places an A2-level learner into the Core 80/20 A2 starting lesson', () => {
    const lowAnswers: Record<string, string> = {}
    const result = evaluateQuickPlacement(lowAnswers, 'core-80-20', CORE_80_20_LESSONS)
    expect(result.level).toBe('A2')
    expect(result.track).toBe('core-80-20')
    expect(result.recommendedLessonId).toBe('core-8020-a2-intro-smalltalk')
  })

  it('places high-scoring learners into C1/B2 according to goal track', () => {
    const perfectAnswers = Object.fromEntries(
      PLACEMENT_QUESTIONS.map((q) => [q.id, q.correctOption])
    )
    const core = evaluateQuickPlacement(perfectAnswers, 'core-80-20', CORE_80_20_LESSONS)
    expect(core.level).toBe('C1')
    expect(core.recommendedLessonId).toBe('core-8020-c1-executive-tradeoff')
  })

  it('passes test-out at >=75% score and recommends i+1 without locking any lessons', () => {
    const exam = TEST_OUT_EXAMS.A2
    const answers = Object.fromEntries(exam.questions.map((q) => [q.id, q.correctOption]))
    const result = evaluateTestOut('A2', answers, CORE_80_20_LESSONS)

    expect(result.passed).toBe(true)
    expect(result.score).toBe(4)
    expect(result.nextRecommendedLevel).toBe('B1')
    expect(result.locksOtherLessons).toBe(false)
    expect(result.suggestedLessonId).toBe('core-8020-b1-status-and-help')

    const failResult = evaluateTestOut('B1', {}, CORE_80_20_LESSONS)
    expect(failResult.passed).toBe(false)
    expect(failResult.locksOtherLessons).toBe(false)
  })
})
