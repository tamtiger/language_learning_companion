import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

describe('Nút ôn thẻ trên màn Hôm nay', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  const renderToday = () =>
    render(<TodayPage onStartLesson={() => undefined} onStartQuickPractice={() => undefined} onStartSrsReview={() => undefined} />)

  it('người mới chưa lưu thẻ nào thấy "Thử ôn thẻ gợi ý", không phải "Ôn thẻ SRS"', () => {
    renderToday()
    expect(screen.getByRole('button', { name: /thử ôn thẻ gợi ý \(\d+\)/i })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^ôn thẻ srs/i })).toBeNull()
  })

  it('khi đã có thẻ đã lưu thì giữ nhãn "Ôn thẻ SRS"', () => {
    useAppStore.getState().toggleSavedCard('chunk:daily-standup-b1:stand-chunk-1')
    renderToday()
    expect(screen.getByRole('button', { name: /^ôn thẻ srs \(\d+\)/i })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /thử ôn thẻ gợi ý/i })).toBeNull()
  })
})
