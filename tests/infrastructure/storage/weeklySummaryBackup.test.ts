import { beforeEach, describe, expect, it } from 'vitest'
import {
  CURRENT_STORAGE_VERSION,
  migrateProgressEnvelope,
  parseBackup,
  serializeBackup
} from '@/infrastructure/storage/progressStorage'
import { createCapabilityBackup, useAppStore } from '@/shared/hooks/useAppStore'

const baseV7 = () => ({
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
const summary = { weekStart: '2026-12-14', studyMinutes: 95, starStories: 1 }

describe('optional weeklySummary in the v7 backup', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('createCapabilityBackup adds the summary and keeps version 7 and every other field', () => {
    const at = new Date(2026, 11, 16, 10)
    useAppStore.getState().addStudyMinutes(95, at)
    useAppStore.getState().saveStarStory({
      label: 'Outage', competency: 'ownership', situation: 'S', task: 'T', action: 'A', result: 'R'
    })
    const backup = createCapabilityBackup(useAppStore.getState(), '2026-12-16T12:00:00.000Z', at)
    expect(backup.storageVersion).toBe(CURRENT_STORAGE_VERSION)
    expect(backup.weeklySummary).toEqual(summary)
    const { weeklySummary: _summary, ...rest } = backup
    expect(Object.keys(rest).sort()).toEqual([
      'customDecks', 'dailyStreak', 'exportedAt', 'interviewMocks', 'lessonProgress', 'savedCardIds',
      'settings', 'srsProgress', 'storageVersion', 'storyBank', 'studyLog'
    ])
  })

  it('accepts a v7 file without the field', () => {
    const parsed = parseBackup(baseV7())
    expect(parsed.success).toBe(true)
    expect(parsed.success && 'weeklySummary' in parsed.data).toBe(false)
  })

  it('accepts a valid summary and returns the same envelope as the file without it', () => {
    const withField = parseBackup({ ...baseV7(), weeklySummary: summary })
    const without = parseBackup(baseV7())
    expect(withField.success && without.success).toBe(true)
    if (!withField.success || !without.success) return
    expect(withField.data.weeklySummary).toEqual(summary)
    const strip = ({ weeklySummary: _w, ...rest }: typeof withField.data) => rest
    expect(strip(withField.data)).toEqual(strip(without.data))
    const { exportedAt: _e, weeklySummary: _s, ...envelope } = withField.data
    expect(migrateProgressEnvelope(envelope).success).toBe(true)
  })

  it.each([
    ['negative studyMinutes', { ...summary, studyMinutes: -1 }],
    ['fractional starStories', { ...summary, starStories: 1.5 }],
    ['month 13', { ...summary, weekStart: '2026-13-40' }],
    ['a slash date', { ...summary, weekStart: '14/12/2026' }],
    ['a missing key', { weekStart: '2026-12-14', studyMinutes: 1 }],
    ['an extra key', { ...summary, extra: 1 }]
  ])('rejects %s with an error naming weeklySummary', (_name, value) => {
    const parsed = parseBackup({ ...baseV7(), weeklySummary: value })
    expect(parsed.success).toBe(false)
    expect(parsed.success ? '' : parsed.error).toContain('weeklySummary')
  })

  it('round-trips through serializeBackup and parseBackup and imports twice to the same state', () => {
    const backup = createCapabilityBackup(useAppStore.getState(), '2026-12-16T12:00:00.000Z', new Date(2026, 11, 16))
    const parsed = parseBackup(serializeBackup(backup))
    expect(parsed).toEqual({ success: true, data: backup })
    if (!parsed.success) return
    const { exportedAt: _e, weeklySummary: _s, ...envelope } = parsed.data
    useAppStore.getState().restoreEnvelope(envelope)
    const first = JSON.stringify(createCapabilityBackup(useAppStore.getState(), '2026-12-16T12:00:00.000Z', new Date(2026, 11, 16)))
    useAppStore.getState().restoreEnvelope(envelope)
    expect(JSON.stringify(createCapabilityBackup(useAppStore.getState(), '2026-12-16T12:00:00.000Z', new Date(2026, 11, 16)))).toBe(first)
  })
})
