import { z } from 'zod'
import type { LanguageCode, NativeLanguageCode } from '../../domain/language/language_config'

export type CurriculumTrackFilter = 'all' | 'software-engineer' | 'core-80-20'
export type TestOutLevel = 'A2' | 'B1' | 'B2'

export interface LearnerPreferences {
  targetLanguage: LanguageCode
  nativeLanguage: NativeLanguageCode
  preferredTrack: CurriculumTrackFilter
  testedOutLevels: TestOutLevel[]
}

export const LEARNER_PREFS_STORAGE_KEY = 'language-companion-learner-prefs-v1'

export const DEFAULT_LEARNER_PREFERENCES: LearnerPreferences = {
  targetLanguage: 'en',
  nativeLanguage: 'vi',
  preferredTrack: 'all',
  testedOutLevels: []
}

const LearnerPreferencesSchema = z.object({
  targetLanguage: z.enum(['en', 'ja', 'zh', 'ko', 'es', 'fr', 'de']).default('en'),
  nativeLanguage: z.enum(['vi', 'en']).default('vi'),
  preferredTrack: z.enum(['all', 'software-engineer', 'core-80-20']).default('all'),
  testedOutLevels: z.array(z.enum(['A2', 'B1', 'B2'])).default([])
})

const memoryStore = new Map<string, string>()

function getSafeLocalStorage() {
  try {
    if (typeof window !== 'undefined') {
      const candidate = window.localStorage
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
    // Fallback cleanly in restricted/test environments.
  }
  return {
    getItem: (key: string) => memoryStore.get(key) ?? null,
    setItem: (key: string, value: string) => { memoryStore.set(key, value) },
    removeItem: (key: string) => { memoryStore.delete(key) }
  }
}

export function loadLearnerPreferences(): LearnerPreferences {
  try {
    const raw = getSafeLocalStorage().getItem(LEARNER_PREFS_STORAGE_KEY)
    if (!raw) return DEFAULT_LEARNER_PREFERENCES
    const parsed = LearnerPreferencesSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : DEFAULT_LEARNER_PREFERENCES
  } catch {
    return DEFAULT_LEARNER_PREFERENCES
  }
}

export function saveLearnerPreferences(prefs: LearnerPreferences): void {
  try {
    getSafeLocalStorage().setItem(LEARNER_PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function resetLearnerPreferences(): void {
  try {
    getSafeLocalStorage().removeItem(LEARNER_PREFS_STORAGE_KEY)
  } catch {
    // Ignore storage errors cleanly.
  }
}
