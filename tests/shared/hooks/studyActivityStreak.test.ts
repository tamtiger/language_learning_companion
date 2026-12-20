import { beforeEach, describe, expect, it } from 'vitest'
import type { InterviewMock } from '@/domain/learning/interviewMock'
import { localDateKey } from '@/domain/progress/srs'
import { useAppStore } from '@/shared/hooks/useAppStore'

const mock = (at: Date): InterviewMock => ({
  id: 'mock-1',
  kind: 'star-20',
  at: at.toISOString(),
  durationSec: 1200,
  rubricTotal: 9,
  rubricMax: 12,
  passed: true,
  recorded: false
})

const streak = () => useAppStore.getState().dailyStreak

describe('study days from mock interviews and study time', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('counts a recorded mock interview as a study day', () => {
    const at = new Date(2026, 11, 16, 10, 0, 0)
    useAppStore.getState().recordInterviewMock(mock(at))
    expect(streak().currentDays).toBe(1)
    expect(streak().activeWeekDates).toContain(localDateKey(at))
  })

  it('counts study minutes above zero as a study day on the local date of the write', () => {
    const at = new Date(2026, 11, 16, 10, 0, 0)
    useAppStore.getState().addStudyMinutes(2, at)
    expect(streak().currentDays).toBe(1)
    expect(streak().activeWeekDates).toContain(localDateKey(at))
  })

  it('does not count zero minutes', () => {
    useAppStore.getState().addStudyMinutes(0, new Date(2026, 11, 16, 10, 0, 0))
    expect(streak().currentDays).toBe(0)
    expect(streak().activeWeekDates).toEqual([])
  })
})
