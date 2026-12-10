import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { SrsReviewSession } from '@/features/practice/deck/SrsReviewSession'

describe('SrsReviewSession and CustomDeckModal', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('runs a 3-minute active recall flow, reveals answer, rates Forgot/Hard/Good, and records streak', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    useAppStore.getState().toggleSavedCard('chunk:daily-standup-b1:stand-chunk-1')

    render(<SrsReviewSession onBack={onBack} />)

    expect(screen.getByRole('heading', { name: /ôn nhanh 3 phút/i })).toBeTruthy()
    await user.type(screen.getByRole('textbox', { name: /nhớ lại bằng tiếng anh/i }), 'Yesterday, I completed validation.')
    await user.click(screen.getByRole('button', { name: /hiện đáp án/i }))

    expect(screen.getByText(/Yesterday, I completed ___, which ___\./i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /nhớ tốt/i }))

    expect(screen.getByRole('heading', { name: /đã hoàn thành phiên ôn 3 phút/i })).toBeTruthy()
    expect(useAppStore.getState().srsProgress['chunk:daily-standup-b1:stand-chunk-1']?.intervalDays).toBe(1)
    expect(useAppStore.getState().dailyStreak.currentDays).toBe(1)
  })

  it('creates custom decks via manual input, pasted list, and file upload up to 5000 cards', async () => {
    const user = userEvent.setup()
    render(<SrsReviewSession onBack={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /\+ tạo bộ thẻ/i }))
    expect(screen.getByText(/5000\/5000 thẻ tự tạo/i)).toBeTruthy()

    await user.type(screen.getByLabelText(/tên bộ thẻ/i), 'Standup phrases')
    await user.type(screen.getByLabelText(/từ hoặc cụm 1/i), 'circle back')
    await user.type(screen.getByLabelText(/nghĩa 1/i), 'quay lại trao đổi sau')
    await user.click(screen.getByRole('button', { name: /^tạo bộ \(/i }))

    expect(useAppStore.getState().customDecks).toHaveLength(1)
    expect(useAppStore.getState().customDecks[0]?.cards[0]).toMatchObject({
      front: 'circle back',
      back: 'quay lại trao đổi sau'
    })

    // Paste list tab
    await user.click(screen.getByRole('button', { name: /\+ tạo bộ thẻ/i }))
    await user.type(screen.getByLabelText(/tên bộ thẻ/i), 'Pasted deck')
    await user.click(screen.getByRole('tab', { name: /dán danh sách/i }))
    await user.type(screen.getByLabelText(/dán danh sách từ/i), 'cutover - chuyển đổi hệ thống\nfallback - phương án dự phòng')
    await user.click(screen.getByRole('button', { name: /^tạo bộ \(/i }))

    expect(useAppStore.getState().customDecks).toHaveLength(2)

    // File import tab
    await user.click(screen.getByRole('button', { name: /\+ tạo bộ thẻ/i }))
    await user.type(screen.getByLabelText(/tên bộ thẻ/i), 'File deck')
    await user.click(screen.getByRole('tab', { name: /nhập từ file/i }))
    const file = new File(['hotfix, vá lỗi khẩn cấp\n'], 'words.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText(/chọn file csv hoặc json/i), file)
    await screen.findByText(/tìm thấy 1 thẻ hợp lệ/i)
    await user.click(screen.getByRole('button', { name: /^tạo bộ \(/i }))

    expect(useAppStore.getState().customDecks).toHaveLength(3)
  })
})
