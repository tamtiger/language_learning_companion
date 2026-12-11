import type { StoryCompetency } from '../progress/storyBank'

export const MOCK_KINDS = ['star-20', 'design-10'] as const
export type MockKind = (typeof MOCK_KINDS)[number]

/** Cấu hình cổng T7: 2 mock 20 phút (8 câu STAR) và 1 phần giải thích thiết kế 10 phút. */
export const MOCK_CONFIG: Record<MockKind, { label: string; minutes: number; questionCount: number }> = {
  'star-20': { label: 'Mock STAR 20 phút (8 câu)', minutes: 20, questionCount: 8 },
  'design-10': { label: 'Giải thích thiết kế 10 phút', minutes: 10, questionCount: 1 }
}

export const MOCK_PASS_THRESHOLD = 7
export const MAX_INTERVIEW_MOCKS = 100
export const RUBRIC_MAX_PER_CRITERION = 2

export const RUBRIC_CRITERIA = [
  { id: 'structure', label: 'Cấu trúc STAR / Situation rõ', hint: 'Bối cảnh, nhiệm vụ, hành động, kết quả theo thứ tự dễ theo dõi.' },
  { id: 'ownAction', label: 'Hành động của riêng mình', hint: 'Nói "I", nêu việc cụ thể bạn đã làm, không chỉ "we".' },
  { id: 'result', label: 'Kết quả có số liệu', hint: 'Có con số hoặc tác động đo được và một bài học.' },
  { id: 'fluency', label: 'Độ trôi chảy', hint: 'Ít ngập ngừng dài, tự sửa gọn, không dừng để dịch.' },
  { id: 'timing', label: 'Trả lời đúng thời gian', hint: 'Mỗi câu khoảng 2 phút rưỡi (STAR) hoặc trọn 10 phút (thiết kế).' }
] as const

export type RubricCriterionId = (typeof RUBRIC_CRITERIA)[number]['id']
export type RubricScores = Record<RubricCriterionId, 0 | 1 | 2>

export const STAR_QUESTIONS: ReadonlyArray<{ competency: StoryCompetency; question: string }> = [
  { competency: 'ownership', question: 'Tell me about a time you took ownership of something that was not your job.' },
  { competency: 'conflict', question: 'Tell me about a disagreement with a teammate and how you resolved it.' },
  { competency: 'failure', question: 'Tell me about a project that failed or a mistake you made. What did you learn?' },
  { competency: 'leadership', question: 'Tell me about a time you led a team or a task without formal authority.' },
  { competency: 'ambiguity', question: 'Tell me about a time you had unclear requirements. How did you move forward?' },
  { competency: 'influence', question: 'Tell me about a time you convinced others to change their approach.' },
  { competency: 'mentoring', question: 'Tell me about a time you helped a colleague grow or learn something.' },
  { competency: 'delivery', question: 'Tell me about a time you delivered under a tight deadline. What did you trade off?' }
]

export const DESIGN_PROMPT =
  'Explain the design of a system you built or know well: the requirements, the main components, one trade-off you chose, and how it fails.'

export interface InterviewMock {
  id: string
  kind: MockKind
  at: string
  durationSec: number
  rubricTotal: number
  rubricMax: number
  passed: boolean
  recorded: boolean
}

export function scoreMock(scores: RubricScores): { total: number; max: number; passed: boolean } {
  let total = 0
  for (const criterion of RUBRIC_CRITERIA) {
    const value = scores[criterion.id]
    if (!Number.isInteger(value) || value < 0 || value > RUBRIC_MAX_PER_CRITERION) {
      throw new Error(`Điểm rubric không hợp lệ cho tiêu chí ${criterion.id}`)
    }
    total += value
  }
  return { total, max: RUBRIC_CRITERIA.length * RUBRIC_MAX_PER_CRITERION, passed: total >= MOCK_PASS_THRESHOLD }
}

/** Chỉ metadata: không chứa câu trả lời hay audio. */
export function buildInterviewMock(input: {
  id: string
  kind: MockKind
  at: Date
  durationSec: number
  scores: RubricScores
  recorded: boolean
}): InterviewMock {
  const score = scoreMock(input.scores)
  return {
    id: input.id,
    kind: input.kind,
    at: input.at.toISOString(),
    durationSec: Math.max(0, Math.round(input.durationSec)),
    rubricTotal: score.total,
    rubricMax: score.max,
    passed: score.passed,
    recorded: input.recorded
  }
}

export function appendInterviewMock(list: readonly InterviewMock[], entry: InterviewMock): InterviewMock[] {
  return [...list, entry].slice(-MAX_INTERVIEW_MOCKS)
}
