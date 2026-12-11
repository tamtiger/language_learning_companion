import { beforeEach, describe, expect, it } from 'vitest'
import {
  createCapabilityBackup,
  migratePersistedAppState,
  parseCapabilityBackup,
  useAppStore
} from '@/shared/hooks/useAppStore'
import { localDateKey } from '@/domain/progress/srs'
import { ProgressBackupSchema, migrateProgressEnvelope } from '@/infrastructure/storage/progressStorage'

const mock = {
  id: 'mock-1', kind: 'star-20' as const, at: '2026-12-11T10:00:00.000Z',
  durationSec: 1180, rubricTotal: 8, rubricMax: 10, passed: true, recorded: false
}

function baseV7() {
  return { storageVersion: 7, lessonProgress: {}, settings: { theme: 'dark' }, storyBank: [], srsProgress: {}, savedCardIds: [], customDecks: [], dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] } }
}

describe('backup studyLog và interviewMocks', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
  })

  it('xuất đúng hình dạng và giữ nguyên khi nhập lại (round-trip), storageVersion vẫn là 7', () => {
    const today = new Date()
    const todayKey = localDateKey(today)
    useAppStore.getState().addStudyMinutes(12, today)
    useAppStore.getState().recordInterviewMock(mock)
    const backup = createCapabilityBackup(useAppStore.getState(), '2026-12-11T12:00:00.000Z')

    expect(backup.storageVersion).toBe(7)
    expect(backup.studyLog).toEqual({ [todayKey]: 12 })
    expect(backup.interviewMocks).toEqual([mock])

    const parsed = parseCapabilityBackup(JSON.stringify(backup))
    expect(parsed).toEqual({ success: true, data: backup })
    if (!parsed.success) return
    useAppStore.getState().resetProgress()
    useAppStore.getState().restoreEnvelope(parsed.data)
    expect(useAppStore.getState().studyLog).toEqual({ [todayKey]: 12 })
    expect(useAppStore.getState().interviewMocks).toEqual([mock])
  })

  it('backup version 7 cũ không có hai trường vẫn nhập được với mặc định rỗng', () => {
    const parsed = parseCapabilityBackup({ ...baseV7(), exportedAt: '2026-12-01T00:00:00.000Z' })
    expect(parsed.success).toBe(true)
    if (!parsed.success) return
    expect(parsed.data.studyLog).toEqual({})
    expect(parsed.data.interviewMocks).toEqual([])
    expect(migrateProgressEnvelope(baseV7())).toMatchObject({ success: true, data: { studyLog: {}, interviewMocks: [] } })
  })

  it('backup version 6 cũ nhập được và có mặc định rỗng', () => {
    const v6 = { storageVersion: 6, lessonProgress: {}, settings: { theme: 'dark' }, storyBank: [], exportedAt: '2026-12-01T00:00:00.000Z' }
    const parsed = parseCapabilityBackup(v6)
    expect(parsed.success).toBe(true)
    if (parsed.success) expect(parsed.data).toMatchObject({ storageVersion: 7, studyLog: {}, interviewMocks: [] })
  })

  it('từ chối dữ liệu sai hình dạng', () => {
    const bad = (extra: Record<string, unknown>) => ProgressBackupSchema.safeParse({ ...baseV7(), exportedAt: '2026-12-01T00:00:00.000Z', ...extra }).success
    expect(bad({ studyLog: { '2026-12-11': -1 } })).toBe(false)
    expect(bad({ studyLog: { '2026-12-11': 1.5 } })).toBe(false)
    expect(bad({ studyLog: { 'hôm nay': 3 } })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, kind: 'other' }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, answerText: 'nội dung' }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, rubricTotal: 11 }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, rubricTotal: 8, passed: false }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, rubricTotal: 6, passed: true }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, rubricTotal: 6, passed: false }] })).toBe(true)
    expect(bad({ interviewMocks: [{ ...mock, durationSec: 10801 }] })).toBe(false)
    expect(bad({ interviewMocks: [{ ...mock, durationSec: 10800 }] })).toBe(true)
    expect(bad({ studyLog: { '2026-12-11': 3 }, interviewMocks: [mock] })).toBe(true)
  })

  it('trạng thái persisted cũ không có hai trường vẫn hydrate với mặc định rỗng', () => {
    const state = migratePersistedAppState({ theme: 'dark', currentCefrLevel: null, activeLessonId: null, lessonProgress: {}, storyBank: [], srsProgress: {}, savedCardIds: [], customDecks: [], dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] } }, 7)
    expect(state).toMatchObject({ studyLog: {}, interviewMocks: [] })
  })

  it('nhập backup không làm mất khóa ngày tương lai trong studyLog', () => {
    const future = localDateKey(new Date(Date.now() + 3 * 86_400_000))
    const parsed = parseCapabilityBackup({ ...baseV7(), studyLog: { [future]: 9 }, exportedAt: '2026-12-01T00:00:00.000Z' })
    expect(parsed.success).toBe(true)
    if (!parsed.success) return
    useAppStore.getState().restoreEnvelope(parsed.data)
    expect(useAppStore.getState().studyLog).toEqual({ [future]: 9 })
  })

  it('lưu tối đa 100 mục mock mới nhất trong store', () => {
    for (let i = 0; i < 103; i += 1) useAppStore.getState().recordInterviewMock({ ...mock, id: `m${i}` })
    const list = useAppStore.getState().interviewMocks
    expect(list).toHaveLength(100)
    expect(list[0].id).toBe('m3')
  })
})
