import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { requestAiCoachFeedback } from '@/infrastructure/ai/aiCoach'
import {
  DEFAULT_AI_COACH_CONFIG,
  clearByokApiKey,
  loadAiCoachConfig,
  loadByokApiKey,
  resetAiCoachConfig,
  saveAiCoachConfig,
  saveByokApiKey,
  validateAiCoachConfig
} from '@/infrastructure/ai/aiCoachConfig'

const sampleRequest = {
  learnerText: 'Yesterday I update the service and wait for review.',
  mode: 'written' as const,
  scenario: 'Update incident progress',
  prompt: 'Summarize update and blocker',
  modelResponse: 'Yesterday I updated the service and I am waiting for review.',
  requiredElements: ['update', 'review']
}

describe('ai_coach config isolation & offline-first client', () => {
  beforeEach(() => {
    resetAiCoachConfig()
    clearByokApiKey()
  })

  afterEach(() => {
    resetAiCoachConfig()
    clearByokApiKey()
  })

  it('defaults to off and rejects insecure non-localhost HTTP endpoints or missing BYOK key', () => {
    expect(loadAiCoachConfig()).toEqual(DEFAULT_AI_COACH_CONFIG)
    expect(loadByokApiKey()).toBe('')

    expect(validateAiCoachConfig({
      enabled: true,
      mode: 'local-llm',
      endpoint: 'http://127.0.0.1:11434/v1/chat/completions',
      model: 'llama3.2'
    }, '').valid).toBe(true)

    expect(validateAiCoachConfig({
      enabled: true,
      mode: 'local-llm',
      endpoint: 'http://example.com/v1/chat/completions',
      model: 'llama3.2'
    }, '').valid).toBe(false)

    expect(validateAiCoachConfig({
      enabled: true,
      mode: 'byok',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini'
    }, '').valid).toBe(false)

    saveByokApiKey('sk-session-only-secret')
    saveAiCoachConfig({
      enabled: true,
      mode: 'byok',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini'
    })
    expect(loadByokApiKey()).toBe('sk-session-only-secret')
    clearByokApiKey()
    expect(loadByokApiKey()).toBe('')
  })

  it('makes ZERO fetch calls when opt-in is disabled and falls back cleanly on network error', async () => {
    const fetchMock = vi.fn()
    const offline = await requestAiCoachFeedback(DEFAULT_AI_COACH_CONFIG, '', sampleRequest, fetchMock)

    expect(fetchMock).not.toHaveBeenCalled()
    expect(offline.feedback.source).toBe('offline-heuristic')
    expect(offline.notice).toBeNull()

    fetchMock.mockRejectedValueOnce(new Error('Connection refused'))
    const unreachable = await requestAiCoachFeedback(
      { enabled: true, mode: 'local-llm', endpoint: 'http://127.0.0.1:11434/v1/chat/completions', model: 'llama3.2' },
      '',
      sampleRequest,
      fetchMock
    )
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(unreachable.feedback.source).toBe('offline-heuristic')
    expect(unreachable.notice).toMatch(/offline/i)
  })

  it('calls configured Local LLM or BYOK endpoint with Authorization only in BYOK mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              goalAssessment: 'Đã đủ update và review.',
              naturalExpression: 'Dùng "awaiting review" thay cho "wait for review".',
              recurringErrorCard: {
                front: 'Yesterday I updated ___ (past simple)',
                back: 'Đừng quên -ed cho hành động hôm qua.'
              },
              personalizedRewrite: 'Yesterday I updated the service and I am awaiting code review.',
              upgradeTable: [
                { original: 'Yesterday I update', upgraded: 'Yesterday I updated', note: 'Thì quá khứ đơn' }
              ]
            })
          }
        }]
      })
    })

    const result = await requestAiCoachFeedback(
      { enabled: true, mode: 'byok', endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
      'sk-secret-key',
      sampleRequest,
      fetchMock
    )

    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer sk-secret-key')
    expect(result.feedback.source).toBe('byok')
    expect(result.feedback.personalizedRewrite).toContain('awaiting code review')
  })
})
