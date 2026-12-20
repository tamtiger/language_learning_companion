import { describe, expect, it } from 'vitest'
import type { StoryEntry } from '@/domain/progress/storyBank'
import { buildWeeklySummary, countPreparedStories } from '@/domain/progress/weeklySummary'
import { localDateKey } from '@/domain/progress/srs'

const story = (id: string): StoryEntry => ({ id, label: id, competencyIds: ['ownership'], createdAt: '2026-12-14T00:00:00.000Z', lastPracticedAt: null })
const full = { situation: 'a', task: 'b', action: 'c', result: 'd' }

describe('countPreparedStories', () => {
  it('counts only stories with all four non-blank parts', () => {
    const bank = [story('s1'), story('s2'), story('s3'), story('s4')]
    const texts = {
      s1: full,
      s2: { ...full, result: '' },
      s3: { ...full, action: '   ' },
      orphan: full
    } as never
    expect(countPreparedStories(bank, texts)).toBe(1)
  })

  it('is 0 without texts', () => {
    expect(countPreparedStories([story('s1')], {})).toBe(0)
  })
})

describe('buildWeeklySummary', () => {
  const log = {
    [localDateKey(new Date(2026, 11, 14))]: 30,
    [localDateKey(new Date(2026, 11, 16))]: 65,
    [localDateKey(new Date(2026, 11, 13))]: 99
  }
  const input = { studyLog: log, storyBank: [story('s1')], starTexts: { s1: full } }

  it.each([
    ['Sunday 2026-12-20', new Date(2026, 11, 20, 12), 95],
    ['Monday 2026-12-14', new Date(2026, 11, 14, 8), 30],
    ['Wednesday 2026-12-16', new Date(2026, 11, 16, 23), 95]
  ])('uses Monday 2026-12-14 as weekStart on %s and sums this week up to that day', (_name, now, minutes) => {
    const summary = buildWeeklySummary(input.studyLog, input.storyBank, input.starTexts, now)
    expect(summary.weekStart).toBe('2026-12-14')
    expect(summary.studyMinutes).toBe(minutes)
    expect(summary.starStories).toBe(1)
  })
})
