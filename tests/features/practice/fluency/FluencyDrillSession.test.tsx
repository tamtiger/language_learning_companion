import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { FluencyDrillSession } from '@/features/practice/fluency/FluencyDrillSession'
import { isBlocked } from '../../../helpers/aria'

describe('FluencyDrillSession', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
  })

  it('runs 3 consecutive fluency rounds (60s -> 45s -> 30s), records durations, and updates streak', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<FluencyDrillSession onBack={onBack} />)

    expect(screen.getByRole('heading', { name: /phản xạ 60–45–30s/i })).toBeTruthy()
    expect(screen.getByText(/mục tiêu 60s/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /bắt đầu timer-only/i }))
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    await user.click(screen.getByRole('button', { name: /sang lượt 2 \(45s\)/i }))
    expect(screen.getByText(/mục tiêu 45s/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /bắt đầu timer-only/i }))
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    await user.click(screen.getByRole('button', { name: /sang lượt 3 \(30s\)/i }))
    expect(screen.getByText(/mục tiêu 30s/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /bắt đầu timer-only/i }))
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    await user.click(screen.getByRole('button', { name: /hoàn tất 3 lượt/i }))
    expect(screen.getByText(/đã hoàn thành 3 lượt phản xạ 60 → 45 → 30s/i)).toBeTruthy()
    expect(screen.getByText(/lượt 1 \(60s\):/i)).toBeTruthy()
    expect(screen.getByText(/lượt 2 \(45s\):/i)).toBeTruthy()
    expect(screen.getByText(/lượt 3 \(30s\):/i)).toBeTruthy()
    expect(useAppStore.getState().dailyStreak.currentDays).toBeGreaterThanOrEqual(1)
  })

  it('switches 3 hint levels (Dễ / Vừa / Khó) and supports Nghe điền nối âm tab', async () => {
    const user = userEvent.setup()
    render(<FluencyDrillSession onBack={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Vừa' }))
    expect(screen.getByText(/chỉ hiện khung câu rút gọn/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Khó' }))
    expect(screen.getByText(/chỉ giữ tình huống & gợi ý tiếng việt/i)).toBeTruthy()

    await user.click(screen.getByRole('tab', { name: /nghe điền nối âm/i }))
    expect(screen.getByLabelText(/điền cụm từ bạn nghe được/i)).toBeTruthy()
    const blankPrompt = screen.getByLabelText(/câu khuyết/i)?.textContent ?? ''
    expect(blankPrompt).toContain('[ ___ ]')
  })
})
