import { z } from 'zod'
import { getSafeLocalStorage } from './learnerPreferences'

/** Learner-written STAR text lives only under this key: never in the persisted store or in a backup. */
export const STAR_STORY_TEXT_KEY = 'language-companion-star-story-text-v1'
export const STAR_PART_MAX_LENGTH = 600
export const STAR_TEXT_MAX_STORIES = 30

const PartSchema = z.string().trim().min(1).max(STAR_PART_MAX_LENGTH)
const StarStoryTextSchema = z.object({
  situation: PartSchema,
  task: PartSchema,
  action: PartSchema,
  result: PartSchema
}).strict()
const StarStoryTextsSchema = z.record(z.string().min(1).max(64), StarStoryTextSchema)
  .refine((texts) => Object.keys(texts).length <= STAR_TEXT_MAX_STORIES)

export type StarStoryText = z.infer<typeof StarStoryTextSchema>
export type StarStoryTexts = Record<string, StarStoryText>

export function loadStarStoryTexts(): StarStoryTexts {
  try {
    const raw = getSafeLocalStorage().getItem(STAR_STORY_TEXT_KEY)
    if (!raw) return {}
    const parsed = StarStoryTextsSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : {}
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
