import { weekStartKey } from './srs'
import type { StarStoryTexts } from '../../infrastructure/storage/starStoryText'
import type { StoryEntry } from './storyBank'
import { sumThisWeek, type StudyLog } from './studyTime'
import { STAR_PARTS } from './starStories'

export interface WeeklySummary {
  /** Monday of the current local week, YYYY-MM-DD. */
  weekStart: string
  studyMinutes: number
  starStories: number
}

/** Stories in the bank whose four STAR parts are all written (orphan text is ignored). */
export function countPreparedStories(storyBank: readonly StoryEntry[], texts: StarStoryTexts): number {
  return storyBank.filter((story) => {
    const text = texts[story.id]
    return text !== undefined && STAR_PARTS.every((part) => text[part].trim().length > 0)
  }).length
}

export function buildWeeklySummary(
  studyLog: StudyLog,
  storyBank: readonly StoryEntry[],
  texts: StarStoryTexts,
  now: Date
): WeeklySummary {
  return {
    weekStart: weekStartKey(now),
    studyMinutes: sumThisWeek(studyLog, now),
    starStories: countPreparedStories(storyBank, texts)
  }
}
