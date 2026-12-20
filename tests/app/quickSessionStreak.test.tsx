import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { useAppStore } from '@/shared/hooks/useAppStore'

vi.mock('@/features/practice/spoken/GuidedShadowing', () => ({
  GuidedShadowing: ({ onComplete }: { onComplete?: () => void }) => (
    <button type="button" onClick={() => onComplete?.()}>Hoàn tất phiên giả lập</button>
  )
}))

describe('quick session counts as a study day', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('moves the streak to 1 after the quick session completes and shows it on Today', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(useAppStore.getState().dailyStreak.currentDays).toBe(0)

    await user.click(screen.getByRole('button', { name: /bắt đầu phiên nhanh/i }))
    await user.click(await screen.findByRole('button', { name: 'Hoàn tất phiên giả lập' }))
    expect(useAppStore.getState().dailyStreak.currentDays).toBe(1)

    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(await screen.findByText(/1 ngày liên tiếp/)).toBeTruthy()
  })
})
