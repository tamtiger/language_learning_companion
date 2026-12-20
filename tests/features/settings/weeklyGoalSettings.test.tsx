import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { Settings } from '@/features/settings/Settings'
import { loadLearnerPreferences } from '@/infrastructure/storage/learnerPreferences'

const LABEL = 'Mục tiêu học mỗi tuần (phút)'

async function submit(user: ReturnType<typeof userEvent.setup>, value: string) {
  const input = screen.getByLabelText(LABEL)
  await user.clear(input)
  if (value) await user.type(input, value)
  await user.click(screen.getByRole('button', { name: /lưu mục tiêu tuần/i }))
}

describe('weekly goal field in Settings', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('saves a valid goal and shows it again after reopening Settings', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Settings />)
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).value).toBe('240')
    await submit(user, '300')
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(300)
    unmount()
    render(<Settings />)
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).value).toBe('300')
  })

  it('accepts the boundaries 30 and 1200', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    await submit(user, '30')
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(30)
    await submit(user, '1200')
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(1200)
  })

  it.each(['', '29', '1201', '12.5', 'abc'])('rejects %j with an error mentioning 30 and 1200 and keeps the previous goal', async (bad) => {
    const user = userEvent.setup()
    useAppStore.getState().updateLearnerPreferences({ weeklyGoalMinutes: 300 })
    render(<Settings />)
    await submit(user, bad)
    const status = await screen.findByRole('status')
    expect(status.textContent).toContain('30')
    expect(status.textContent).toContain('1200')
    expect(loadLearnerPreferences().weeklyGoalMinutes).toBe(300)
  })
})
