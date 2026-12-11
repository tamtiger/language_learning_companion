import { describe, expect, it } from 'vitest'
import { STORY_COMPETENCIES } from '@/content/schema'
import {
  DESIGN_PROMPT,
  MAX_INTERVIEW_MOCKS,
  MOCK_CONFIG,
  MOCK_PASS_THRESHOLD,
  RUBRIC_CRITERIA,
  STAR_QUESTIONS,
  appendInterviewMock,
  buildInterviewMock,
  scoreMock,
  type RubricScores
} from '@/domain/learning/interviewMock'

const all = (value: 0 | 1 | 2): RubricScores => ({
  structure: value, ownAction: value, result: value, fluency: value, timing: value
})

describe('interviewMock', () => {
  it('cấu hình hai loại mock và 8 câu STAR phủ đúng 8 năng lực story bank', () => {
    expect(MOCK_CONFIG['star-20']).toMatchObject({ minutes: 20, questionCount: 8 })
    expect(MOCK_CONFIG['design-10']).toMatchObject({ minutes: 10, questionCount: 1 })
    expect(STAR_QUESTIONS).toHaveLength(8)
    expect(STAR_QUESTIONS.map((q) => q.competency).sort()).toEqual([...STORY_COMPETENCIES].sort())
    expect(DESIGN_PROMPT.length).toBeGreaterThan(20)
  })

  it('rubric cố định 5 tiêu chí, mỗi tiêu chí 0-2 điểm, ngưỡng đạt 7/10', () => {
    expect(RUBRIC_CRITERIA).toHaveLength(5)
    expect(MOCK_PASS_THRESHOLD).toBe(7)
    expect(scoreMock(all(2))).toEqual({ total: 10, max: 10, passed: true })
    expect(scoreMock(all(1))).toEqual({ total: 5, max: 10, passed: false })
    expect(scoreMock({ ...all(1), structure: 2, ownAction: 2 })).toEqual({ total: 7, max: 10, passed: true })
    expect(scoreMock({ ...all(1), structure: 2, ownAction: 1 })).toEqual({ total: 6, max: 10, passed: false })
  })

  it('từ chối điểm ngoài 0-2 hoặc thiếu tiêu chí', () => {
    expect(() => scoreMock({ ...all(1), result: 3 as 2 })).toThrow()
    expect(() => scoreMock({ ...all(1), fluency: 1.5 as 1 })).toThrow()
    const { timing: _t, ...missing } = all(1)
    expect(() => scoreMock(missing as RubricScores)).toThrow()
  })

  it('buildInterviewMock chỉ chứa đúng các trường metadata, không có nội dung trả lời', () => {
    const entry = buildInterviewMock({
      id: 'mock-1', kind: 'star-20', at: new Date('2026-12-11T10:00:00.000Z'),
      durationSec: 1100.6, scores: all(2), recorded: true
    })
    expect(entry).toEqual({
      id: 'mock-1', kind: 'star-20', at: '2026-12-11T10:00:00.000Z',
      durationSec: 1101, rubricTotal: 10, rubricMax: 10, passed: true, recorded: true
    })
    expect(Object.keys(entry).sort()).toEqual(
      ['at', 'durationSec', 'id', 'kind', 'passed', 'recorded', 'rubricMax', 'rubricTotal']
    )
  })

  it('giữ tối đa 100 mục mới nhất', () => {
    let list = [] as ReturnType<typeof appendInterviewMock>
    for (let i = 0; i < MAX_INTERVIEW_MOCKS + 5; i += 1) {
      list = appendInterviewMock(list, buildInterviewMock({
        id: `m${i}`, kind: 'design-10', at: new Date(2026, 0, 1, 0, i), durationSec: 60, scores: all(1), recorded: false
      }))
    }
    expect(MAX_INTERVIEW_MOCKS).toBe(100)
    expect(list).toHaveLength(100)
    expect(list[0].id).toBe('m5')
    expect(list.at(-1)?.id).toBe('m104')
  })
})
