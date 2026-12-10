import { describe, expect, it } from 'vitest'
import {
  countLanguageUnits,
  formatLanguageUnitCount,
  getLanguageProfile
} from '@/domain/language/languageConfig'

describe('language_config multi-language core', () => {
  it('defaults to English targetLanguage with Vietnamese nativeLanguage and word counting', () => {
    const profile = getLanguageProfile()
    expect(profile.targetLanguage).toBe('en')
    expect(profile.nativeLanguage).toBe('vi')
    expect(profile.ttsLocale).toBe('en-US')
    expect(profile.sttLocale).toBe('en-US')
    expect(profile.unitMode).toBe('word')
    expect(countLanguageUnits('Yesterday I resolved the blocker.', profile.unitMode)).toBe(5)
    expect(formatLanguageUnitCount(5, profile)).toBe('5 từ')
  })

  it('switches to character counting and language-specific locales for Japanese and Chinese', () => {
    const ja = getLanguageProfile('ja', 'vi')
    expect(ja.ttsLocale).toBe('ja-JP')
    expect(ja.sttLocale).toBe('ja-JP')
    expect(ja.unitMode).toBe('character')
    expect(countLanguageUnits('おはようございます。', ja.unitMode)).toBe(9)
    expect(formatLanguageUnitCount(9, ja)).toBe('9 ký tự')

    const zh = getLanguageProfile('zh', 'en')
    expect(zh.ttsLocale).toBe('zh-CN')
    expect(zh.unitMode).toBe('character')
    expect(countLanguageUnits('你好世界！', zh.unitMode)).toBe(4)
  })
})
