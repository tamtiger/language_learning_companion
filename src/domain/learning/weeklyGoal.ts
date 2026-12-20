import type { TodayQueueItem } from '../progress/progress'
import type { WeeklyFocus } from '../../infrastructure/storage/learnerPreferences'

/** The two interview lessons a "star-interview" week brings forward, in this order. */
export const STAR_FOCUS_LESSON_IDS = ['interview-behavioral-story-bank-b2', 'behavioral-interview-ownership-b2'] as const

type FocusItem = Pick<TodayQueueItem, 'lessonId' | 'kind'>

/**
 * Brings the STAR lessons to the front of the new-work part of the queue.
 * Due reviews and lessons in progress always stay first; other items keep their relative order.
 */
export function prioritizeForFocus<T extends FocusItem>(queue: readonly T[], focus: WeeklyFocus): T[] {
  if (focus !== 'star-interview') return [...queue]
  const isUrgent = (item: T) => item.kind === 'review' || item.kind === 'resume'
  const urgent = queue.filter(isUrgent)
  const rest = queue.filter((item) => !isUrgent(item))
  const star = STAR_FOCUS_LESSON_IDS
    .map((id) => rest.find((item) => item.lessonId === id))
    .filter((item): item is T => item !== undefined)
  if (star.length === 0) return [...queue]
  return [...urgent, ...star, ...rest.filter((item) => !star.includes(item))]
}
