export type AiCoachMode = 'off' | 'local-llm' | 'byok'

export interface AiCoachConfig {
  enabled: boolean
  mode: AiCoachMode
  endpoint: string
  model: string
}

export const AI_COACH_CONFIG_STORAGE_KEY = 'language-companion-ai-coach-v1'
export const BYOK_API_KEY_SESSION_KEY = 'language-companion-ai-byok-key-session'

export const DEFAULT_AI_COACH_CONFIG: AiCoachConfig = {
  enabled: false,
  mode: 'off',
  endpoint: 'http://127.0.0.1:11434/v1/chat/completions',
  model: 'llama3.2'
}

const memoryLocal = new Map<string, string>()
const memorySession = new Map<string, string>()

function getSafeStorage(kind: 'localStorage' | 'sessionStorage'): {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
} {
  const fallbackMap = kind === 'localStorage' ? memoryLocal : memorySession
  try {
    if (typeof window !== 'undefined') {
      const candidate = window[kind]
      if (
        candidate
        && typeof candidate.getItem === 'function'
        && typeof candidate.setItem === 'function'
        && typeof candidate.removeItem === 'function'
      ) {
        return candidate
      }
    }
  } catch {
    // Opaque origin or disabled browser storage -> fall back to in-memory map cleanly.
  }
  return {
    getItem: (key) => fallbackMap.get(key) ?? null,
    setItem: (key, value) => {
      fallbackMap.set(key, value)
    },
    removeItem: (key) => {
      fallbackMap.delete(key)
    }
  }
}

export function loadAiCoachConfig(): AiCoachConfig {
  try {
    const raw = getSafeStorage('localStorage').getItem(AI_COACH_CONFIG_STORAGE_KEY)
    if (!raw) return DEFAULT_AI_COACH_CONFIG
    const parsed = JSON.parse(raw) as Partial<AiCoachConfig>
    if (
      typeof parsed.enabled !== 'boolean'
      || (parsed.mode !== 'off' && parsed.mode !== 'local-llm' && parsed.mode !== 'byok')
      || typeof parsed.endpoint !== 'string'
      || typeof parsed.model !== 'string'
    ) {
      return DEFAULT_AI_COACH_CONFIG
    }
    return {
      enabled: parsed.enabled,
      mode: parsed.mode,
      endpoint: parsed.endpoint,
      model: parsed.model
    }
  } catch {
    return DEFAULT_AI_COACH_CONFIG
  }
}

export function saveAiCoachConfig(config: AiCoachConfig): void {
  try {
    getSafeStorage('localStorage').setItem(AI_COACH_CONFIG_STORAGE_KEY, JSON.stringify(config))
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function resetAiCoachConfig(): void {
  try {
    getSafeStorage('localStorage').removeItem(AI_COACH_CONFIG_STORAGE_KEY)
  } catch {
    // Ignore storage errors cleanly.
  }
}

export function loadByokApiKey(): string {
  try {
    return getSafeStorage('sessionStorage').getItem(BYOK_API_KEY_SESSION_KEY) ?? ''
  } catch {
    return ''
  }
}

export function saveByokApiKey(apiKey: string): void {
  try {
    const storage = getSafeStorage('sessionStorage')
    const trimmed = apiKey.trim()
    if (trimmed) {
      storage.setItem(BYOK_API_KEY_SESSION_KEY, trimmed)
    } else {
      storage.removeItem(BYOK_API_KEY_SESSION_KEY)
    }
  } catch {
    // Ignore storage errors cleanly.
  }
}

export function clearByokApiKey(): void {
  try {
    getSafeStorage('sessionStorage').removeItem(BYOK_API_KEY_SESSION_KEY)
  } catch {
    // Ignore storage errors cleanly.
  }
}

function isLocalhostHttpUrl(url: URL): boolean {
  return url.protocol === 'http:'
    && (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]')
}

export function validateAiCoachConfig(
  config: AiCoachConfig,
  apiKey: string
): { valid: boolean; error?: string } {
  if (!config.enabled || config.mode === 'off') {
    return { valid: true }
  }

  if (!config.model.trim()) {
    return { valid: false, error: 'Cần nhập tên model (ví dụ: llama3.2 hoặc gpt-4o-mini).' }
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(config.endpoint.trim())
  } catch {
    return { valid: false, error: 'Endpoint URL không hợp lệ.' }
  }

  if (config.mode === 'local-llm') {
    if (!isLocalhostHttpUrl(parsedUrl) && parsedUrl.protocol !== 'https:') {
      return {
        valid: false,
        error: 'Local LLM chỉ chấp nhận http://127.0.0.1, http://localhost hoặc https://.'
      }
    }
    return { valid: true }
  }

  if (parsedUrl.protocol !== 'https:') {
    return {
      valid: false,
      error: 'BYOK API bắt buộc dùng kết nối https:// để bảo vệ API key.'
    }
  }

  if (!apiKey.trim()) {
    return {
      valid: false,
      error: 'Cần nhập BYOK API key (chỉ lưu trong sessionStorage của phiên hiện tại).'
    }
  }

  return { valid: true }
}
