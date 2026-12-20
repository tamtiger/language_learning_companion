import { describe, expect, it } from 'vitest'
import { buildSelfCheck, formatSelfCheck, selfCheckConflict } from '@/domain/learning/selfCheck'

const contract = { minWords: 40, maxWords: 60, requiredElements: ['problem', 'what I tried', 'one question'] }
const words = (count: number) => Array.from({ length: count }, (_, index) => `w${index}`).join(' ')

describe('buildSelfCheck', () => {
  it('counts words and shows an empty draft as 0 of 40-60', () => {
    const check = buildSelfCheck('', contract)
    expect(check.words).toBe(0)
    expect(formatSelfCheck(check)).toBe('Tự kiểm: 0 từ (cần 40–60) · Dấu hỏi: 0')
  })

  it('treats exactly the minimum and the maximum as in range, one outside as not', () => {
    expect(buildSelfCheck(words(40), contract).range).toBe('ok')
    expect(buildSelfCheck(words(60), contract).range).toBe('ok')
    expect(buildSelfCheck(words(39), contract).range).toBe('short')
    expect(buildSelfCheck(words(61), contract).range).toBe('long')
  })

  it('counts every question mark, including repeated ones', () => {
    expect(buildSelfCheck('Why?? How? Really', contract).questionMarks).toBe(3)
    expect(buildSelfCheck('no marks here', contract).questionMarks).toBe(0)
  })

  it('only asks for a question mark when an element mentions a question', () => {
    const noQuestion = { ...contract, requiredElements: ['problem', 'deadline'] }
    const check = buildSelfCheck('hello', noQuestion)
    expect(check.needsQuestion).toBe(false)
    expect(formatSelfCheck(check)).not.toContain('Dấu hỏi')
    expect(buildSelfCheck('hello', contract).needsQuestion).toBe(true)
  })
})

describe('selfCheckConflict', () => {
  const allMet = ['met', 'met', 'met'] as const
  it('returns a reason when everything is rated met but the draft is short', () => {
    const reason = selfCheckConflict(buildSelfCheck(words(5), contract), allMet)
    expect(reason).toContain('thiếu từ')
    expect(reason).toContain('Dấu hỏi: 0')
    expect(reason).toContain('vẫn có thể lưu')
  })

  it('names a missing question mark even when the length is right', () => {
    const reason = selfCheckConflict(buildSelfCheck(words(45), contract), allMet)
    expect(reason).toContain('Dấu hỏi: 0')
    expect(reason).not.toContain('thiếu từ')
  })

  it('names too many words', () => {
    expect(selfCheckConflict(buildSelfCheck(`${words(70)}?`, contract), allMet)).toContain('vượt')
  })

  it('returns null when the draft is fine, when not everything is rated met, or when nothing is rated', () => {
    expect(selfCheckConflict(buildSelfCheck(`${words(45)}?`, contract), allMet)).toBeNull()
    expect(selfCheckConflict(buildSelfCheck(words(5), contract), ['met', 'not-met', 'met'])).toBeNull()
    expect(selfCheckConflict(buildSelfCheck(words(5), contract), ['met', 'not-rated', 'met'])).toBeNull()
    expect(selfCheckConflict(buildSelfCheck(words(5), contract), [])).toBeNull()
  })
})
