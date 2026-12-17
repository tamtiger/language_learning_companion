import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { CustomMaterialSession } from '@/features/practice/deck/CustomMaterialSession'

describe('CustomMaterialSession Bring Your Own Material', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
  })

  it('splits pasted text locally into GuidedShadowing chunks and saves SRS cards', async () => {
    const user = userEvent.setup()
    render(<CustomMaterialSession onBack={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /dùng email mẫu/i }))
    await user.click(screen.getByRole('button', { name: /tách câu & tạo bài luyện/i }))

    expect(screen.getByText(/đã tách 3 câu/i)).toBeTruthy()
    expect(screen.getByText(/luyện theo cụm câu/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /lưu tất cả vào bộ thẻ srs/i }))
    expect(useAppStore.getState().customDecks).toHaveLength(1)
    expect(useAppStore.getState().customDecks[0]?.cards).toHaveLength(3)
  })

  it('imports an .srt subtitle file locally and merges cues into shadowing sentences', async () => {
    const user = userEvent.setup()
    render(<CustomMaterialSession onBack={vi.fn()} />)

    const srtContent = [
      '1',
      '00:00:01,000 --> 00:00:02,500',
      'Thanks for flagging the timeout',
      '',
      '2',
      '00:00:02,600 --> 00:00:04,900',
      'before the release window!'
    ].join('\n')

    const file = new File([srtContent], 'incident-review.srt', { type: 'text/plain' })
    Object.defineProperty(file, 'text', {
      value: () => Promise.resolve(srtContent)
    })

    const fileInput = screen.getByLabelText(/tải file \.srt \/ \.vtt \/ \.txt/i)
    await user.upload(fileInput, file)

    await user.click(screen.getByRole('button', { name: /tách câu & tạo bài luyện/i }))
    expect(screen.getByText(/đã tách 1 câu/i)).toBeTruthy()
    expect(screen.getByText(/incident-review/i)).toBeTruthy()
  })
})
