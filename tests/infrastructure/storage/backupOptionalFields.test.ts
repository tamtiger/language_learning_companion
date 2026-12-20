import { describe, expect, it } from 'vitest'
import { parseBackup } from '@/infrastructure/storage/progressStorage'

const base = () => ({
  storageVersion: 7,
  lessonProgress: {},
  settings: { theme: 'dark' },
  storyBank: [],
  srsProgress: {},
  savedCardIds: [],
  customDecks: [],
  dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
  exportedAt: '2026-12-20T00:00:00.000Z'
})

describe('v7 backup optional fields', () => {
  it('accepts a backup without studyLog and interviewMocks and fills defaults', () => {
    const parsed = parseBackup(base())
    expect(parsed.success).toBe(true)
    if (!parsed.success) return
    expect(parsed.data.studyLog).toEqual({})
    expect(parsed.data.interviewMocks).toEqual([])
  })

  it('rejects an unknown key and names it in the error', () => {
    const parsed = parseBackup({ ...base(), foo: 1 })
    expect(parsed.success).toBe(false)
    expect(parsed.success ? '' : parsed.error).toContain('foo')
  })
})
