import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { Settings } from '@/features/settings/Settings'
import { weekStartKey } from '@/domain/progress/srs'

const base = () => ({
  storageVersion: 7,
  lessonProgress: {},
  settings: { theme: 'light' },
  storyBank: [],
  srsProgress: {},
  savedCardIds: [],
  customDecks: [],
  dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] },
  exportedAt: '2026-12-20T00:00:00.000Z'
})
const file = (data: unknown) => new File([JSON.stringify(data)], 'backup.json', { type: 'application/json' })

describe('Settings and the weekly summary', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows the summary line that matches the current state', () => {
    const now = new Date()
    useAppStore.getState().addStudyMinutes(25, now)
    useAppStore.getState().saveStarStory({ label: 'L', competency: 'ownership', situation: 'S', task: 'T', action: 'A', result: 'R' })
    render(<Settings />)
    expect(screen.getByText(`Tóm tắt tuần sẽ ghi vào backup: tuần bắt đầu ${weekStartKey(now)} · 25 phút · 1 câu STAR`)).toBeTruthy()
  })

  it('imports a valid weeklySummary without adding it to the state', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), file({ ...base(), weeklySummary: { weekStart: '2026-12-14', studyMinutes: 95, starStories: 1 } }))
    await user.click(await screen.findByRole('button', { name: /xác nhận import/i }))
    expect(useAppStore.getState().theme).toBe('light')
    expect('weeklySummary' in useAppStore.getState()).toBe(false)
  })

  it('rejects an invalid weeklySummary with the field name and keeps current data', async () => {
    const user = userEvent.setup()
    useAppStore.getState().markLessonComplete('keep-me', true)
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), file({ ...base(), weeklySummary: { weekStart: '2026-12-14', studyMinutes: -1, starStories: 1 } }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('weeklySummary'))
    expect(screen.queryByRole('button', { name: /xác nhận import/i })).toBeNull()
    expect(useAppStore.getState().lessonProgress['keep-me']).toBeTruthy()
  })

  it('describes the optional weeklySummary and that STAR text is excluded', () => {
    render(<Settings />)
    expect(screen.getByText(/weeklySummary/)).toBeTruthy()
    expect(screen.getByText(/không gồm nội dung STAR/)).toBeTruthy()
  })
})
