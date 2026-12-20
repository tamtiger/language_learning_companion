import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const NOW = new Date(2026, 11, 16, 12, 0, 0)

describe('Today keeps study minutes and the day streak consistent', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    useAppStore.getState().resetProgress()
  })
  afterEach(() => vi.useRealTimers())

  it('never shows minutes this week next to 0 days in a row', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    act(() => useAppStore.getState().addStudyMinutes(12, NOW))
    expect(screen.getByTestId('study-minutes').textContent).toContain('tuần này 12/')
    expect(screen.getByText(/1 ngày liên tiếp/)).toBeTruthy()
    expect(screen.queryByText(/0 ngày liên tiếp/)).toBeNull()
  })
})
