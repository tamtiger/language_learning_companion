import { describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { STAR_FOCUS_LESSON_IDS, prioritizeForFocus } from '@/domain/learning/weeklyGoal'

type Item = { lessonId: string; kind: 'review' | 'resume' | 'baseline' | 'new' }
const [STORY, OWNERSHIP] = STAR_FOCUS_LESSON_IDS
const item = (lessonId: string, kind: Item['kind']): Item => ({ lessonId, kind })
const ids = (items: Item[]) => items.map((entry) => entry.lessonId)

describe('prioritizeForFocus', () => {
  const queue: Item[] = [item('a', 'baseline'), item('b', 'new'), item(OWNERSHIP, 'new'), item('c', 'new'), item(STORY, 'baseline'), item('d', 'new')]

  it('puts the story bank lesson at position 1 and ownership at 2 and keeps the others in order', () => {
    expect(ids(prioritizeForFocus(queue, 'star-interview'))).toEqual([STORY, OWNERSHIP, 'a', 'b', 'c', 'd'])
  })

  it('keeps every review and resume item ahead of the two STAR lessons', () => {
    const withDue: Item[] = [item('r1', 'review'), item('r2', 'resume'), ...queue]
    expect(ids(prioritizeForFocus(withDue, 'star-interview'))).toEqual(['r1', 'r2', STORY, OWNERSHIP, 'a', 'b', 'c', 'd'])
  })

  it('returns the input queue unchanged for the general focus', () => {
    const result = prioritizeForFocus(queue, 'general')
    expect(result).toEqual(queue)
    expect(result.every((entry, index) => entry === queue[index])).toBe(true)
  })

  it('returns the queue unchanged when both STAR lessons are no longer in it', () => {
    const rest = queue.filter((entry) => !STAR_FOCUS_LESSON_IDS.includes(entry.lessonId as never))
    expect(prioritizeForFocus(rest, 'star-interview')).toEqual(rest)
  })

  it('moves only the STAR lesson that is still in the queue', () => {
    const one = [item('a', 'new'), item(OWNERSHIP, 'new')]
    expect(ids(prioritizeForFocus(one, 'star-interview'))).toEqual([OWNERSHIP, 'a'])
  })

  it('does not mutate its input', () => {
    const copy = [...queue]
    prioritizeForFocus(queue, 'star-interview')
    expect(queue).toEqual(copy)
  })
})

describe('STAR focus lessons exist in the content', () => {
  it('are bundled with a performance task and the international-interview capability', () => {
    const lessons = getBundledCatalog().lessons
    for (const id of STAR_FOCUS_LESSON_IDS) {
      const lesson = lessons.find((entry) => entry.lessonId === id)
      expect(lesson, id).toBeDefined()
      expect(lesson?.performanceTask, id).toBeDefined()
      expect(lesson?.capabilities).toContain('international-interview')
    }
  })
})
