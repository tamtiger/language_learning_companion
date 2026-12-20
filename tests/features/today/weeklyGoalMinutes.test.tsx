import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const WEDNESDAY = new Date(2026, 11, 16, 12, 0, 0)

describe('Today weekly minutes against the goal', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(WEDNESDAY)
    useAppStore.getState().resetProgress()
  })
  afterEach(() => vi.useRealTimers())

  const text = () => screen.getByTestId('study-minutes').textContent ?? ''

  it('shows 0/240 for new data', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    expect(text()).toContain('tuần này 0/240 phút')
  })

  it('shows the minutes studied this week against the goal', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    act(() => useAppStore.getState().addStudyMinutes(95, WEDNESDAY))
    expect(text()).toContain('95/240 phút')
  })

  it('follows a changed goal and drops the old one', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    act(() => useAppStore.getState().updateLearnerPreferences({ weeklyGoalMinutes: 300 }))
    expect(text()).toContain('/300 phút')
    expect(text()).not.toContain('/240')
  })
})
