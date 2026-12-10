import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { PhraseLookupPanel } from '@/features/practice/coach/PhraseLookupPanel'

describe('PhraseLookupPanel 1-4 word contextual lookup', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
  })

  it('shows Speaking vs Writing difference, Vietnamese pitfalls, validates >4 words, and saves to SRS in 1 click', async () => {
    const user = userEvent.setup()
    render(<PhraseLookupPanel />)

    const input = screen.getByLabelText(/tra cứu nhanh từ hoặc cụm 1–4 từ/i)
    await user.type(input, 'one two three four five')
    await user.click(screen.getByRole('button', { name: /^tra cứu$/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/1–4 từ/i)

    await user.clear(input)
    await user.type(input, 'trade-off')
    await user.click(screen.getByRole('button', { name: /^tra cứu$/i }))

    expect(screen.getByText(/nói \(speaking\)/i)).toBeTruthy()
    expect(screen.getByText(/viết \(writing\)/i)).toBeTruthy()
    expect(screen.getByText(/lỗi người việt hay gặp/i)).toBeTruthy()
    expect(screen.getByText(/clear trade-off between lower latency/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /\+ ôn tập/i }))
    expect(screen.getByRole('button', { name: /đã lưu ôn/i })).toBeTruthy()
    expect(useAppStore.getState().savedCardIds.length).toBeGreaterThanOrEqual(1)
  })
})
