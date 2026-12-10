import { describe, expect, it } from 'vitest'
import {
  buildCoachPrompt,
  buildOfflineCoachFeedback,
  parseAiCoachResponse,
  type AiCoachRequest
} from '@/domain/learning/aiCoachFeedback'

const sampleRequest: AiCoachRequest = {
  learnerText: 'Yesterday I fix the timeout bug, next I will deploy.',
  mode: 'spoken',
  scenario: 'Cập nhật standup ngắn gọn cho team.',
  prompt: 'State completed work, current blocker, and next action.',
  modelResponse: 'Yesterday I resolved the payment timeout, and next I will roll out the monitoring fix.',
  requiredElements: ['timeout', 'blocker', 'deploy']
}

describe('ai_coach_feedback pure domain', () => {
  it('builds 3-point offline feedback, personalized rewrite, and upgrade table without network calls', () => {
    const feedback = buildOfflineCoachFeedback(sampleRequest)

    expect(feedback.source).toBe('offline-heuristic')
    expect(feedback.goalAssessment).toMatch(/timeout/i)
    expect(feedback.goalAssessment).toMatch(/blocker/i)
    expect(feedback.naturalExpression.length).toBeGreaterThan(10)
    expect(feedback.recurringErrorCard.front.length).toBeGreaterThan(2)
    expect(feedback.recurringErrorCard.back.length).toBeGreaterThan(2)
    expect(feedback.personalizedRewrite).toContain('Yesterday I')
    expect(feedback.upgradeTable.length).toBeGreaterThanOrEqual(2)
  })

  it('builds structured JSON instructions for AI Coach prompts', () => {
    const prompt = buildCoachPrompt(sampleRequest)
    expect(prompt.system).toMatch(/JSON/i)
    expect(prompt.system).toContain('personalizedRewrite')
    expect(prompt.user).toContain(sampleRequest.learnerText)
  })

  it('parses fenced valid JSON from LLM and falls back cleanly on malformed output', () => {
    const validRaw = '```json\n' + JSON.stringify({
      goalAssessment: 'Đạt 2/3 ý, còn thiếu blocker.',
      naturalExpression: 'Hãy nói "I ran into a timeout blocker" thay vì nói chung chung.',
      recurringErrorCard: {
        front: 'Yesterday I resolved ___ (past tense)',
        back: 'Dùng thì quá khứ đơn khi kể việc đã xong hôm qua.'
      },
      personalizedRewrite: 'Yesterday I fixed the timeout issue, currently no blocker remains, next I will deploy.',
      upgradeTable: [
        { original: 'Yesterday I fix', upgraded: 'Yesterday I resolved', note: 'Chia quá khứ đơn rõ ràng' },
        { original: 'will deploy', upgraded: 'will roll out to production', note: 'Tự nhiên hơn trong standup' }
      ]
    }) + '\n```'

    const parsed = parseAiCoachResponse(validRaw, 'local-llm', sampleRequest)
    expect(parsed.source).toBe('local-llm')
    expect(parsed.personalizedRewrite).toContain('Yesterday I fixed the timeout issue')
    expect(parsed.upgradeTable).toHaveLength(2)

    const fallback = parseAiCoachResponse('not json at all', 'byok', sampleRequest)
    expect(fallback.source).toBe('offline-heuristic')
    expect(fallback.recurringErrorCard.front.length).toBeGreaterThan(0)
  })
})
