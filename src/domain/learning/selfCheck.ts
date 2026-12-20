import { countLanguageUnits } from '../language/languageConfig'
import type { RubricState } from '../progress/progress'

export interface SelfCheckContract {
  minWords: number
  maxWords: number
  requiredElements: readonly string[]
}

export type LengthState = 'short' | 'ok' | 'long'

export interface SelfCheck {
  words: number
  minWords: number
  maxWords: number
  range: LengthState
  questionMarks: number
  /** True when a required element asks the learner to include a question. */
  needsQuestion: boolean
}

/** Counts that a learner can verify on their own draft; they never change a rubric rating. */
export function buildSelfCheck(text: string, contract: SelfCheckContract): SelfCheck {
  const words = countLanguageUnits(text, 'word')
  return {
    words,
    minWords: contract.minWords,
    maxWords: contract.maxWords,
    range: words < contract.minWords ? 'short' : words > contract.maxWords ? 'long' : 'ok',
    questionMarks: (text.match(/\?/gu) ?? []).length,
    needsQuestion: contract.requiredElements.some((element) => /question/iu.test(element))
  }
}

export function formatSelfCheck(check: SelfCheck): string {
  const base = `Tự kiểm: ${check.words} từ (cần ${check.minWords}–${check.maxWords})`
  return check.needsQuestion ? `${base} · Dấu hỏi: ${check.questionMarks}` : base
}

/** Why the draft does not match what the learner is about to rate as met; null when nothing is off. */
export function selfCheckConflict(check: SelfCheck, ratings: readonly RubricState[]): string | null {
  if (ratings.length === 0 || ratings.some((rating) => rating !== 'met')) return null
  const reasons: string[] = []
  if (check.range === 'short') reasons.push(`thiếu từ (${check.words}/${check.minWords})`)
  if (check.range === 'long') reasons.push(`vượt số từ cho phép (${check.words}/${check.maxWords})`)
  if (check.needsQuestion && check.questionMarks === 0) reasons.push('Dấu hỏi: 0')
  if (reasons.length === 0) return null
  return `Bạn chấm Đạt mọi tiêu chí nhưng bản nháp còn lệch: ${reasons.join('; ')}. Bạn vẫn có thể lưu như đã chấm.`
}
