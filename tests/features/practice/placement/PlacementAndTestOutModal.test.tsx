import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { PlacementAndTestOutModal } from '@/features/practice/placement/PlacementAndTestOutModal'

describe('PlacementAndTestOutModal', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
  })

  it('runs Quick Placement, saves preferred level/track, and launches suggested lesson', async () => {
    const user = userEvent.setup()
    const onStartLesson = vi.fn()
    render(<PlacementAndTestOutModal onClose={vi.fn()} onStartLesson={onStartLesson} />)

    await user.click(screen.getByRole('button', { name: /xem trình độ gợi ý/i }))
    expect(screen.getByText(/đề xuất vùng i\+1 ở mức a2/i)).toBeTruthy()
    expect(useAppStore.getState().currentCefrLevel).toBe('A2')

    await user.click(screen.getByRole('button', { name: /bắt đầu bài gợi ý/i }))
    expect(onStartLesson).toHaveBeenCalledWith('core-8020-a2-intro-smalltalk')
  })

  it('evaluates non-locking stage Test-out and updates testedOutLevels when passed', async () => {
    const user = userEvent.setup()
    render(<PlacementAndTestOutModal onClose={vi.fn()} onStartLesson={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /kiểm tra vượt cấp/i }))
    await user.click(screen.getByLabelText('Could we move our call to 3 PM instead?'))
    await user.click(screen.getByLabelText('What are you working on this week?'))
    await user.click(screen.getByLabelText("Hi, I'm Linh and I work on backend operations."))
    await user.click(screen.getByLabelText("Perfect, I'll send the calendar invite right away."))

    await user.click(screen.getByRole('button', { name: /chấm bài vượt cấp/i }))
    expect(screen.getByText(/đã vượt chặng a2 \(4\/4\)/i)).toBeTruthy()
    expect(screen.getByText(/các bài học khác không bị khóa/i)).toBeTruthy()
    expect(useAppStore.getState().learnerPreferences.testedOutLevels).toContain('A2')
  })
})
