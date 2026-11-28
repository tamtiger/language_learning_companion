import {
  buildCoachPrompt,
  buildOfflineCoachFeedback,
  parseAiCoachResponse,
  type AiCoachFeedback,
  type AiCoachRequest
} from '../../domain/learning/ai_coach_feedback'
import { validateAiCoachConfig, type AiCoachConfig } from './ai_coach_config'

export interface AiCoachResult {
  feedback: AiCoachFeedback
  notice: string | null
}

/**
 * Request AI Coach feedback only when explicitly enabled & valid;
 * guarantees ZERO network calls when disabled and resilient offline fallback on failure.
 */
export async function requestAiCoachFeedback(
  config: AiCoachConfig,
  apiKey: string,
  request: AiCoachRequest,
  fetchImpl: typeof fetch = fetch
): Promise<AiCoachResult> {
  if (!config.enabled || config.mode === 'off') {
    return {
      feedback: buildOfflineCoachFeedback(request),
      notice: null
    }
  }

  const check = validateAiCoachConfig(config, apiKey)
  if (!check.valid) {
    return {
      feedback: buildOfflineCoachFeedback(request),
      notice: `${check.error ?? 'Cấu hình AI Coach chưa hợp lệ.'} Đã dùng nhận xét offline.`
    }
  }

  const { system, user } = buildCoachPrompt(request)
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? window.setTimeout(() => controller.abort(), 15_000) : null

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }
    if (config.mode === 'byok' && apiKey.trim()) {
      headers.Authorization = `Bearer ${apiKey.trim()}`
    }

    const response = await fetchImpl(config.endpoint.trim(), {
      method: 'POST',
      headers,
      signal: controller?.signal,
      body: JSON.stringify({
        model: config.model.trim(),
        temperature: 0.3,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      })
    })

    if (!response.ok) {
      return {
        feedback: buildOfflineCoachFeedback(request),
        notice: `AI Coach trả về lỗi HTTP ${response.status} — đã chuyển sang nhận xét cục bộ offline.`
      }
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
      message?: { content?: string }
    }
    const content = payload.choices?.[0]?.message?.content ?? payload.message?.content ?? ''
    if (!content.trim()) {
      return {
        feedback: buildOfflineCoachFeedback(request),
        notice: 'AI Coach không trả nội dung — đã dùng nhận xét cục bộ offline.'
      }
    }

    return {
      feedback: parseAiCoachResponse(content, config.mode, request),
      notice: null
    }
  } catch {
    return {
      feedback: buildOfflineCoachFeedback(request),
      notice: 'Không thể kết nối AI Coach — đã chuyển sang nhận xét cục bộ offline.'
    }
  } finally {
    if (timer !== null) {
      window.clearTimeout(timer)
    }
  }
}
