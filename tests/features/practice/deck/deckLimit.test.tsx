import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CustomMaterialSession } from '@/features/practice/deck/CustomMaterialSession'
import { SrsReviewSession } from '@/features/practice/deck/SrsReviewSession'
import { useAppStore } from '@/shared/hooks/useAppStore'

/** One stored card short of (or at) the 5000 limit. */
function seed(count: number) {
  useAppStore.setState({
    customDecks: [{ deckId: 'seed', name: 'Seed', createdAt: '2026-12-01T00:00:00.000Z', cards: Array.from({ length: count }, (_, index) => ({ id: `custom:seed:${index + 1}`, front: `f${index}`, back: `b${index}` })) }]
  })
}

async function pasteThreeCards(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /\+ tạo bộ thẻ/i }))
  await user.type(screen.getByLabelText(/tên bộ thẻ/i), 'Big')
  await user.click(screen.getByRole('tab', { name: /dán danh sách/i }))
  await user.type(screen.getByLabelText(/dán danh sách từ/i), 'a - 1\nb - 2\nc - 3')
  await user.click(screen.getByRole('button', { name: /^tạo bộ \(/i }))
}

describe('deck import over the 5000 card limit', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('keeps the dialog open, says how many cards were dropped and cannot be submitted twice', async () => {
    const user = userEvent.setup()
    seed(4999)
    render(<SrsReviewSession onBack={vi.fn()} />)
    await pasteThreeCards(user)

    expect(screen.getByRole('dialog').textContent).toContain('Đã tạo bộ với 1 thẻ; bỏ 2 thẻ')
    expect((screen.getByRole('button', { name: /^tạo bộ \(/i }) as HTMLButtonElement).disabled).toBe(true)
    expect(useAppStore.getState().customDecks).toHaveLength(2)
  })

  it('reports every card as dropped when the deck store is already full', async () => {
    const user = userEvent.setup()
    seed(5000)
    render(<SrsReviewSession onBack={vi.fn()} />)
    await pasteThreeCards(user)

    expect(screen.getByRole('dialog').textContent).toContain('bỏ 3 thẻ')
  })

  it('tells the learner how many sentences were dropped when saving custom material', async () => {
    const user = userEvent.setup()
    seed(4999)
    render(<CustomMaterialSession onBack={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /dùng email mẫu/i }))
    await user.click(screen.getByRole('button', { name: /tách câu & tạo bài luyện/i }))
    await user.click(screen.getByRole('button', { name: /lưu tất cả vào bộ thẻ srs/i }))

    expect(screen.getByText(/bỏ 2 thẻ/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /đã lưu cả bộ thẻ/i })).toBeNull()
  })
})
