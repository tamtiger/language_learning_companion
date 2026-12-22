import { z } from 'zod'
import { getSafeLocalStorage } from './learnerPreferences'

/** Learner-written STAR text lives only under this key: never in the persisted store or in a backup. */
export const STAR_STORY_TEXT_KEY = 'language-companion-star-story-text-v1'
export const STAR_PART_MAX_LENGTH = 600

const PartSchema = z.string().trim().min(1).max(STAR_PART_MAX_LENGTH)
const StarStoryTextSchema = z.object({
  situation: PartSchema,
  task: PartSchema,
  action: PartSchema,
  result: PartSchema
}).strict()
const StoryIdSchema = z.string().min(1).max(64)

export type StarStoryText = z.infer<typeof StarStoryTextSchema>
export type StarStoryTexts = Record<string, StarStoryText>

export function loadStarStoryTexts(): StarStoryTexts {
  try {
    const raw = getSafeLocalStorage().getItem(STAR_STORY_TEXT_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    const kept: StarStoryTexts = {}
    // One damaged entry must not discard the learner's other stories.
    for (const [id, value] of Object.entries(parsed)) {
      const entry = StarStoryTextSchema.safeParse(value)
      if (entry.success && StoryIdSchema.safeParse(id).success) kept[id] = entry.data
    }
    return kept
  } catch {
    return {}
  }
}

/** Returns false when the browser refused the write, so the caller can leave its own state unchanged. */
export function saveStarStoryTexts(texts: StarStoryTexts): boolean {
  try {
    const storage = getSafeLocalStorage()
    if (Object.keys(texts).length === 0) storage.removeItem(STAR_STORY_TEXT_KEY)
    else storage.setItem(STAR_STORY_TEXT_KEY, JSON.stringify(texts))
    return true
  } catch {
    return false
  }
}

export function clearStarStoryTexts(): void {
  try {
    getSafeLocalStorage().removeItem(STAR_STORY_TEXT_KEY)
  } catch {
    // Ignore storage errors cleanly.
  }
}
