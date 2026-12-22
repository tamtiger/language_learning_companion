import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { TodayPage } from '@/features/today/TodayPage'
import { confirmLeave } from '@/shared/hooks/useUnsavedWork'
import { useAppStore } from '@/shared/hooks/useAppStore'

const DRAFT = 'Nháp chưa lưu của tôi'

async function openStoryPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
  return screen.getByRole('group', { name: 'Câu chuyện 1' })
}
async function openGuide(user: ReturnType<typeof userEvent.setup>) {
  const summary = document.querySelector('details[data-quick-group] > summary') as HTMLElement
  if (!(document.querySelector('details[data-quick-group]') as HTMLDetailsElement).open) await user.click(summary)
  await user.click(screen.getByRole('button', { name: /Cách học/ }))
}
const guideOpen = () => screen.queryByRole('heading', { name: 'Hướng dẫn sử dụng nhanh' }) !== null

describe('unsaved STAR draft survives Escape and the Today tab', () => {
  beforeEach(() => useAppStore.getState().resetProgress())
  afterEach(() => vi.restoreAllMocks())

  it('Escape typed inside a STAR field does not close another Today panel or move focus away', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    await openGuide(user)
    const group = await openStoryPanel(user)
    const label = within(group).getByLabelText(/^Nhãn/)
    await user.type(label, DRAFT)
    await user.keyboard('{Escape}')
    expect(guideOpen()).toBe(true)
    expect((within(screen.getByRole('group', { name: 'Câu chuyện 1' })).getByLabelText(/^Nhãn/) as HTMLInputElement).value).toBe(DRAFT)
  })

  it('Escape during IME composition does not close a panel', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    await openGuide(user)
    fireEvent.keyDown(document.body, { key: 'Escape', isComposing: true })
    expect(guideOpen()).toBe(true)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(guideOpen()).toBe(false)
  })

  it('an unsaved draft registers as unsaved work and a saved one does not', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<TodayPage onStartLesson={() => undefined} />)
    const group = await openStoryPanel(user)
    expect(confirmLeave()).toBe(true)
    expect(confirm).not.toHaveBeenCalled()
    await user.type(within(group).getByLabelText(/^Nhãn/), DRAFT)
    confirmLeave()
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('pressing the Today tab again keeps the open panel and its draft when the learner declines to leave', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)
    const group = await openStoryPanel(user)
    await user.type(within(group).getByLabelText(/^Nhãn/), DRAFT)
    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(confirm).toHaveBeenCalled()
    expect((within(screen.getByRole('group', { name: 'Câu chuyện 1' })).getByLabelText(/^Nhãn/) as HTMLInputElement).value).toBe(DRAFT)
  })
})
