import { describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import {
  buildDueSrsQueue,
  createEmptyDailyStreak,
  extractLessonSrsCards,
  getCurrentWeekDays,
  localDateKey,
  countCardsOverLimit,
  parseDeckFileContent,
  parseDeckTextList,
  recordStudyDate,
  reviewSrsCard,
  type SrsCard
} from '@/domain/progress/srs'

describe('pure chunk & vocab SRS domain', () => {
  it('computes intervals across forgot, hard, and good ratings using injected clock', () => {
    const t0 = new Date('2026-11-28T08:00:00.000Z')
    const firstGood = reviewSrsCard(undefined, 'good', t0)
    expect(firstGood.box).toBe(1)
    expect(firstGood.intervalDays).toBe(1)
    expect(firstGood.nextReviewAt).toBe('2026-11-29T08:00:00.000Z')

    const secondGood = reviewSrsCard(firstGood, 'good', new Date(firstGood.nextReviewAt))
    expect(secondGood.box).toBe(2)
    expect(secondGood.intervalDays).toBe(3)
    expect(secondGood.nextReviewAt).toBe('2026-12-02T08:00:00.000Z')

    const hardStep = reviewSrsCard(secondGood, 'hard', new Date(secondGood.nextReviewAt))
    expect(hardStep.intervalDays).toBe(4)
    expect(hardStep.easeFactor).toBeLessThan(secondGood.easeFactor)

    const lapsed = reviewSrsCard(secondGood, 'forgot', new Date(secondGood.nextReviewAt))
    expect(lapsed.box).toBe(0)
    expect(lapsed.intervalDays).toBe(0)
    expect(lapsed.lapses).toBe(1)
    expect(lapsed.nextReviewAt).toBe('2026-12-02T08:10:00.000Z')
  })

  it('extracts chunk, vocabulary, expression, and example cards from canonical lessons', () => {
    const lessons = getBundledCatalog().lessons
    const cards = extractLessonSrsCards(lessons)

    expect(cards.some((card) => card.kind === 'chunk' && card.lessonId === 'daily-standup-b1')).toBe(true)
    expect(cards.some((card) => card.kind === 'vocab')).toBe(true)
    expect(cards.some((card) => card.kind === 'example')).toBe(true)
    expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length)
  })

  it('prioritizes due saved cards and provides 5 suggested chunks when nothing is saved yet', () => {
    const cards: SrsCard[] = Array.from({ length: 7 }, (_, index) => ({
      id: `chunk:l1:c${index}`,
      kind: 'chunk',
      front: `Chunk ${index}`,
      back: `Nghĩa ${index}`
    }))
    const now = new Date('2026-11-28T10:00:00.000Z')

    const fallback = buildDueSrsQueue(cards, [], {}, now)
    expect(fallback.usingSuggestedFallback).toBe(true)
    expect(fallback.dueCards).toHaveLength(5)

    const saved = ['chunk:l1:c1', 'chunk:l1:c2', 'chunk:l1:c3']
    const queue = buildDueSrsQueue(cards, saved, {
      'chunk:l1:c1': {
        box: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        lapses: 0,
        lastReviewedAt: '2026-11-27T00:00:00.000Z',
        nextReviewAt: '2026-11-28T09:00:00.000Z'
      },
      'chunk:l1:c2': {
        box: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        lapses: 0,
        lastReviewedAt: '2026-11-28T09:00:00.000Z',
        nextReviewAt: '2026-11-29T09:00:00.000Z'
      }
    }, now)

    expect(queue.usingSuggestedFallback).toBe(false)
    expect(queue.dueCards.map((card) => card.id)).toEqual(['chunk:l1:c1', 'chunk:l1:c3'])
  })

  it('parses pasted lists from Word/Excel/Docs and JSON/CSV files', () => {
    const pasted = [
      'Từ\tNghĩa',
      'roll back\tkhôi phục phiên bản trước',
      'latency spike ; tăng đột biến độ trễ',
      'root cause - nguyên nhân gốc rễ',
      'queue depth, độ dài hàng đợi'
    ].join('\n')

    expect(parseDeckTextList(pasted)).toEqual([
      { front: 'roll back', back: 'khôi phục phiên bản trước' },
      { front: 'latency spike', back: 'tăng đột biến độ trễ' },
      { front: 'root cause', back: 'nguyên nhân gốc rễ' },
      { front: 'queue depth', back: 'độ dài hàng đợi' }
    ])

    const jsonCards = parseDeckFileContent('deck.json', JSON.stringify([
      { front: 'idempotent', back: 'lũy đẳng, gọi lại không đổi kết quả' }
    ]))
    expect(jsonCards).toEqual([{ front: 'idempotent', back: 'lũy đẳng, gọi lại không đổi kết quả' }])
  })

  it.each([
    ['a quoted front', '"yes, and",vâng và', 'yes, and', 'vâng và'],
    ['a quoted back', 'latency,"độ trễ, thời gian chờ"', 'latency', 'độ trễ, thời gian chờ'],
    ['both sides quoted', '"a, b", "c, d"', 'a, b', 'c, d'],
    ['another separator inside quotes', 'roll back,"khôi phục; quay lại"', 'roll back', 'khôi phục; quay lại'],
    ['a semicolon file', '"a, b";c', 'a, b', 'c'],
    ['doubled quotes', '"say ""hi"", then go",chào', 'say "hi", then go', 'chào'],
    ['a stray quote', '5" disk, đĩa 5 inch', '5" disk', 'đĩa 5 inch'],
    ['an unclosed quote', '"abc, def', '"abc', 'def'],
    ['unquoted extra commas', 'a, b, c', 'a', 'b, c']
  ])('splits a CSV line with %s', (_name, line, front, back) => {
    expect(parseDeckFileContent('deck.csv', line)).toEqual([{ front, back }])
  })

  it('skips a quoted CSV header row', () => {
    expect(parseDeckFileContent('deck.csv', '"front","back"\n"a, b",c')).toEqual([{ front: 'a, b', back: 'c' }])
  })

  it('tracks consecutive days and maps Mon-Sun activity for the current week', () => {
    const sat = new Date(2026, 10, 28, 12, 0, 0) // Saturday 2026-11-28
    const fri = new Date(2026, 10, 27, 12, 0, 0) // Friday 2026-11-27
    let streak = createEmptyDailyStreak()
    streak = recordStudyDate(streak, fri)
    streak = recordStudyDate(streak, sat)
    streak = recordStudyDate(streak, sat)

    expect(streak.currentDays).toBe(2)
    expect(streak.lastStudyDate).toBe(localDateKey(sat))
    const week = getCurrentWeekDays(streak, sat)
    expect(week).toHaveLength(7)
    expect(week.map((day) => day.label)).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'])
    expect(week.find((day) => day.label === 'T6')?.active).toBe(true)
    expect(week.find((day) => day.label === 'T7')?.active).toBe(true)
    expect(week.find((day) => day.label === 'T7')?.isToday).toBe(true)
    expect(week.find((day) => day.label === 'CN')?.active).toBe(false)
  })
})

describe('countCardsOverLimit', () => {
  it('counts only the cards that do not fit under the custom card limit', () => {
    expect(countCardsOverLimit(3, 4999)).toBe(2)
    expect(countCardsOverLimit(3, 5000)).toBe(3)
    expect(countCardsOverLimit(3, 0)).toBe(0)
  })
})
