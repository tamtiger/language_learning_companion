import { z } from 'zod'

export interface UpgradePhraseItem {
  original: string
  upgraded: string
  note: string
}

export interface AiCoachFeedback {
  source: 'local-llm' | 'byok' | 'offline-heuristic'
  goalAssessment: string
  naturalExpression: string
  recurringErrorCard: {
    front: string
    back: string
  }
  personalizedRewrite: string
  upgradeTable: UpgradePhraseItem[]
}

export interface AiCoachRequest {
  learnerText: string
  mode: 'spoken' | 'written'
  scenario: string
  prompt: string
  modelResponse: string
  requiredElements: string[]
}

const AiCoachResponseSchema = z.object({
  goalAssessment: z.string().min(1),
  naturalExpression: z.string().min(1),
  recurringErrorCard: z.object({
    front: z.string().min(1),
    back: z.string().min(1)
  }),
  personalizedRewrite: z.string().min(1),
  upgradeTable: z.array(z.object({
    original: z.string().min(1),
    upgraded: z.string().min(1),
    note: z.string().min(1)
  })).min(1).max(6)
})

function extractKeywordsFromElements(elements: string[]): string[] {
  return elements
    .map((item) => item.trim())
    .filter(Boolean)
}

const PROBLEM_CUES = /\b(?:fail(?:s|ed|ing|ure)?|errors?|bugs?|issues?|problems?|missing|broken|crash(?:es|ed|ing)?|not found|stuck|blocked|blocker|cannot|can['’]t|doesn['’]t|does not|won['’]t|will not|wrong)\b/iu
const TRIED_CUES = /\b(?:tried|trying|attempted|ran|re-?ran|re-?run|restarted|re-?installed|checked|searched|looked|googled|updated|reset|cleared|tested|debugged)\b/iu
const QUESTION_CUES = /\?|\b(?:could you|can you|would you|will you|do you know|where can|how can|how do|what should|please tell|please advise)\b/iu

/** Elements about a problem, an attempt or a question are matched by meaning; any other element by its words. */
const CONCEPTS: ReadonlyArray<{ word: string; cues: RegExp }> = [
  { word: 'problem', cues: PROBLEM_CUES },
  { word: 'tried', cues: TRIED_CUES },
  { word: 'question', cues: QUESTION_CUES }
]

function elementIsCovered(element: string, lowerText: string): boolean {
  const name = element.toLowerCase()
  const concepts = CONCEPTS.filter((item) => name.includes(item.word))
  if (concepts.length > 0) return concepts.every((item) => item.cues.test(lowerText) || lowerText.includes(item.word))
  const tokens = name.split(/[\s/,_-]+/u).filter((t) => t.length >= 3)
  return tokens.length === 0 ? lowerText.includes(name) : tokens.some((t) => lowerText.includes(t))
}

function buildPersonalizedFallbackRewrite(request: AiCoachRequest): string {
  const cleaned = request.learnerText.trim()
  if (!cleaned) {
    return request.modelResponse
  }

  let rewritten = cleaned
    .replace(/\bYesterday I fix\b/giu, 'Yesterday I resolved')
    .replace(/\bYesterday I update\b/giu, 'Yesterday I updated')
    .replace(/\bI very like\b/giu, 'I really appreciate')
    .replace(/\bwill deploy\b/giu, 'will roll out the deployment')
    .replace(/\bwait for review\b/giu, 'am awaiting code review')

  if (!/[.!?]$/u.test(rewritten)) {
    rewritten = `${rewritten}.`
  }

  return rewritten
}

function detectHeuristicUpgrades(learnerText: string): UpgradePhraseItem[] {
  const lower = learnerText.toLowerCase()
  const items: UpgradePhraseItem[] = []

  if (/\b(?:yesterday|last)\b/i.test(lower) && /\b(?:fix|update|finish|check)\b/i.test(lower)) {
    items.push({
      original: 'Yesterday I fix / update ...',
      upgraded: 'Yesterday I resolved / updated ...',
      note: 'Chia động từ quá khứ đơn khi nêu việc đã xong trước cuộc họp.'
    })
  }
  if (/\bwait for\b/i.test(lower)) {
    items.push({
      original: 'wait for review / approval',
      upgraded: 'am blocked on / awaiting review',
      note: 'Nhấn mạnh trạng thái đang chờ để mở khóa tiến độ.'
    })
  }
  if (/\bvery\b/i.test(lower)) {
    items.push({
      original: 'very important / very slow',
      upgraded: 'critical / noticeably slow',
      note: 'Tránh lặp "very" để câu nghe tự nhiên và chuyên nghiệp hơn.'
    })
  }

  if (items.length < 2) {
    items.push({
      original: 'next I will ...',
      upgraded: 'my next step is to ... right after ...',
      note: 'Gắn rõ mốc thời gian và người phụ trách bước tiếp theo.'
    })
  }
  if (items.length < 2) {
    items.push({
      original: 'there is a problem',
      upgraded: 'we ran into a blocker on ...',
      note: 'Dùng cụm câu trực tiếp của team kỹ thuật quốc tế.'
    })
  }

  return items.slice(0, 4)
}

/** Build deterministic offline 3-point feedback, personalized rewrite, and upgrade table. */
export function buildOfflineCoachFeedback(request: AiCoachRequest): AiCoachFeedback {
  const text = request.learnerText.trim()
  const lower = text.toLowerCase()
  const elements = extractKeywordsFromElements(request.requiredElements)

  const matched = elements.filter((element) => elementIsCovered(element, lower))
  const missing = elements.filter((element) => !matched.includes(element))

  const goalAssessment = !text
    ? 'Chưa có câu trả lời (hoặc bản chép lời STT) để đối chiếu ý. Hãy bật STT khi nói hoặc nhập bản nháp ngắn để tự rà lại từng ý chính.'
    : missing.length === 0
      ? `Đã phủ ${matched.length}/${elements.length} thành phần chính (${matched.join(', ')}). Rất tốt — hãy rút gọn thêm từ thừa.`
      : `Đã chạm ${matched.length}/${elements.length} thành phần (${matched.length ? matched.join(', ') : 'chưa có'}); cần bổ sung rõ: ${missing.join(', ')}.`

  const naturalExpression = request.mode === 'spoken'
    ? 'Khi nói, tách rõ từng cụm 3–5 từ với nhịp nghỉ ngắn (ví dụ: "Right now, I’m blocked on...") thay vì nối một hơi quá dài.'
    : 'Khi viết cập nhật công việc, đặt kết luận và hành động cần hỗ trợ lên câu đầu tiên để người đọc nắm ngay trọng tâm.'

  const upgrades = detectHeuristicUpgrades(text)
  const topUpgrade = upgrades[0]

  return {
    source: 'offline-heuristic',
    goalAssessment,
    naturalExpression,
    recurringErrorCard: {
      front: topUpgrade?.upgraded ?? 'My next step is to ___ right after ___.',
      back: `${topUpgrade?.note ?? 'Nêu rõ bước tiếp theo và mốc thời gian.'} (Gợi ý từ mẫu: "${request.modelResponse.slice(0, 90)}")`
    },
    personalizedRewrite: buildPersonalizedFallbackRewrite(request),
    upgradeTable: upgrades
  }
}

/** Build structured OpenAI-compatible prompt requesting 3-point feedback, rewrite, and upgrades. */
export function buildCoachPrompt(request: AiCoachRequest): { system: string; user: string } {
  const system = [
    'Bạn là huấn luyện viên tiếng Anh thực chiến cho người Việt.',
    'Trả về DUY NHẤT một JSON object hợp lệ (không thêm giải thích ngoài JSON) theo schema:',
    '{',
    '  "goalAssessment": "string ngắn gọn tiếng Việt nhận xét đạt các ý yêu cầu chưa",',
    '  "naturalExpression": "string tiếng Việt chỉ ra 1 cách diễn đạt tự nhiên hơn",',
    '  "recurringErrorCard": { "front": "cụm tiếng Anh sửa đúng dạng thẻ SRS", "back": "nghĩa và lý do sửa ngắn gọn tiếng Việt" },',
    '  "personalizedRewrite": "bản viết/nói lại bằng tiếng Anh bám sát chính ý người học nhưng tự nhiên chuẩn xác hơn",',
    '  "upgradeTable": [{ "original": "cụm người học dùng", "upgraded": "cụm nâng cấp", "note": "ghi chú tiếng Việt ngắn" }]',
    '}'
  ].join('\n')

  const user = [
    `Chế độ: ${request.mode}`,
    `Tình huống: ${request.scenario}`,
    `Đề bài: ${request.prompt}`,
    `Thành phần bắt buộc: ${request.requiredElements.join(', ')}`,
    `Bài mẫu tham khảo: ${request.modelResponse}`,
    `Bài làm của người học: ${request.learnerText}`
  ].join('\n')

  return { system, user }
}

/** Parse AI Coach JSON output strictly with Zod and fall back deterministically if malformed. */
export function parseAiCoachResponse(
  rawText: string,
  source: 'local-llm' | 'byok',
  fallbackRequest: AiCoachRequest
): AiCoachFeedback {
  const stripped = rawText
    .trim()
    .replace(/^```(?:json)?\s*/iu, '')
    .replace(/\s*```$/u, '')
    .trim()

  try {
    const parsedJson = JSON.parse(stripped) as unknown
    const result = AiCoachResponseSchema.safeParse(parsedJson)
    if (!result.success) {
      return buildOfflineCoachFeedback(fallbackRequest)
    }
    return {
      source,
      ...result.data
    }
  } catch {
    return buildOfflineCoachFeedback(fallbackRequest)
  }
}
