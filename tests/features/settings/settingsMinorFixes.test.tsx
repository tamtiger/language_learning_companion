import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Settings } from '@/features/settings/Settings'
import { LEARNER_PREFS_STORAGE_KEY } from '@/infrastructure/storage/learnerPreferences'
import { handleStorageEvent, useAppStore } from '@/shared/hooks/useAppStore'

const backup = () => new File([JSON.stringify({
  storageVersion: 3,
  lessonProgress: {},
  settings: { theme: 'light' },
  exportedAt: '2026-08-19T00:00:00.000Z'
})], 'backup.json', { type: 'application/json' })

async function otherTabSetsGoal(weeklyGoalMinutes: number) {
  window.localStorage.setItem(LEARNER_PREFS_STORAGE_KEY, JSON.stringify({ weeklyGoalMinutes }))
  await act(() => handleStorageEvent(new StorageEvent('storage', { key: LEARNER_PREFS_STORAGE_KEY })))
}

describe('Settings small fixes', () => {
  beforeEach(() => useAppStore.getState().resetProgress())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows the confirm step again when the same file is picked after Hủy', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    const file = backup()
    const input = screen.getByLabelText(/chọn file import/i)

    await user.upload(input, file)
    await user.click(await screen.findByRole('button', { name: 'Hủy' }))
    await user.upload(input, file)

    expect(await screen.findByRole('button', { name: /xác nhận import/i })).toBeTruthy()
  })

  it.each([[0], [23]])('names the backup file with the local date at hour %i', async (hour) => {
    vi.stubEnv('TZ', 'Asia/Ho_Chi_Minh')
    vi.useFakeTimers({ toFake: ['Date'] })
    // 00:30 in this zone is still the previous day in UTC.
    vi.setSystemTime(new Date(2026, 0, 2, hour, 30))
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:x', revokeObjectURL: () => undefined })
    const names: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download) })
    const user = userEvent.setup()
    render(<Settings />)

    await user.click(screen.getByRole('button', { name: 'Tải backup metadata' }))

    expect(names).toEqual(['language_companion_backup_2026-01-02.json'])
  })

  it('an untouched weekly goal field follows the goal saved in another tab', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    await otherTabSetsGoal(600)

    expect((screen.getByLabelText(/mục tiêu học mỗi tuần/i) as HTMLInputElement).value).toBe('600')
    await user.click(screen.getByRole('button', { name: 'Lưu mục tiêu tuần' }))
    expect(useAppStore.getState().learnerPreferences.weeklyGoalMinutes).toBe(600)
  })

  it('keeps an edited weekly goal field when another tab saves', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    const field = screen.getByLabelText(/mục tiêu học mỗi tuần/i) as HTMLInputElement
    await user.clear(field)
    await user.type(field, '90')
    await otherTabSetsGoal(600)

    expect(field.value).toBe('90')
  })
})
