export type LanguageCode = 'en' | 'ja' | 'zh' | 'ko' | 'es' | 'fr' | 'de'
export type NativeLanguageCode = 'vi' | 'en'
export type UnitCountingMode = 'word' | 'character'

export interface LanguageProfile {
  targetLanguage: LanguageCode
  nativeLanguage: NativeLanguageCode
  label: string
  ttsLocale: string
  ttsVoiceHints: string[]
  sttLocale: string
  unitMode: UnitCountingMode
  unitLabel: string
}

export const LANGUAGE_PROFILES: Record<LanguageCode, Omit<LanguageProfile, 'nativeLanguage'>> = {
  en: {
    targetLanguage: 'en',
    label: 'Tiếng Anh (English)',
    ttsLocale: 'en-US',
    ttsVoiceHints: ['English'],
    sttLocale: 'en-US',
    unitMode: 'word',
    unitLabel: 'từ'
  },
  ja: {
    targetLanguage: 'ja',
    label: 'Tiếng Nhật (日本語)',
    ttsLocale: 'ja-JP',
    ttsVoiceHints: ['Japanese'],
    sttLocale: 'ja-JP',
    unitMode: 'character',
    unitLabel: 'ký tự'
  },
  zh: {
    targetLanguage: 'zh',
    label: 'Tiếng Trung (中文)',
    ttsLocale: 'zh-CN',
    ttsVoiceHints: ['Chinese'],
    sttLocale: 'zh-CN',
    unitMode: 'character',
    unitLabel: 'ký tự'
  },
  ko: {
    targetLanguage: 'ko',
    label: 'Tiếng Hàn (한국어)',
    ttsLocale: 'ko-KR',
    ttsVoiceHints: ['Korean'],
    sttLocale: 'ko-KR',
    unitMode: 'word',
    unitLabel: 'từ'
  },
  es: {
    targetLanguage: 'es',
    label: 'Tiếng Tây Ban Nha (Español)',
    ttsLocale: 'es-ES',
    ttsVoiceHints: ['Spanish'],
    sttLocale: 'es-ES',
    unitMode: 'word',
    unitLabel: 'từ'
  },
  fr: {
    targetLanguage: 'fr',
    label: 'Tiếng Pháp (Français)',
    ttsLocale: 'fr-FR',
    ttsVoiceHints: ['French'],
    sttLocale: 'fr-FR',
    unitMode: 'word',
    unitLabel: 'từ'
  },
  de: {
    targetLanguage: 'de',
    label: 'Tiếng Đức (Deutsch)',
    ttsLocale: 'de-DE',
    ttsVoiceHints: ['German'],
    sttLocale: 'de-DE',
    unitMode: 'word',
    unitLabel: 'từ'
  }
}

export function getLanguageProfile(
  targetLanguage: LanguageCode = 'en',
  nativeLanguage: NativeLanguageCode = 'vi'
): LanguageProfile {
  return {
    ...LANGUAGE_PROFILES[targetLanguage],
    nativeLanguage
  }
}

/** Count spoken/written units cleanly for space-delimited vs CJK character scripts. */
export function countLanguageUnits(text: string, mode: UnitCountingMode): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  if (mode === 'character') {
    const chars = trimmed.replace(/[\s\p{P}]/gu, '')
    return Array.from(chars).length
  }
  return trimmed.split(/\s+/u).length
}

export function formatLanguageUnitCount(count: number, profile: LanguageProfile): string {
  return `${count} ${profile.unitLabel}`
}
