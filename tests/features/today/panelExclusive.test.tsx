import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/app/App'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const PANELS = {
  deck: () => screen.queryByRole('dialog', { name: /tạo bộ thẻ/i }),
  lookup: () => screen.queryByRole('heading', { name: /tra cứu/i }),
  placement: () => screen.queryByRole('heading', { name: 'Định vị trình độ & Kiểm tra vượt cấp' }),
  guide: () => screen.queryByRole('heading', { name: 'Hướng dẫn sử dụng nhanh' })
}
const openCount = () => Object.values(PANELS).filter((find) => find() !== null).length

async function openGroup(user: ReturnType<typeof userEvent.setup>) {
  const summary = document.querySelector('details[data-quick-group] > summary') as HTMLElement
  if (!(document.querySelector('details[data-quick-group]') as HTMLDetailsElement).open) await user.click(summary)
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })

describe('Today panels', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('keeps at most one of the four panels open, whichever order they are opened in', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    await openGroup(user)
    await user.click(button('Tra cứu 1–4 từ'))
    expect(PANELS.lookup()).not.toBeNull()
    await user.click(button('Bộ thẻ'))
    expect(PANELS.deck()).not.toBeNull()
    expect(openCount()).toBe(1)
    await user.click(button('Định vị / Vượt cấp'))
    expect(PANELS.placement()).not.toBeNull()
    expect(openCount()).toBe(1)
    await user.click(button(/Cách học/))
    expect(PANELS.guide()).not.toBeNull()
    expect(openCount()).toBe(1)
  })

  it('closes the open panel with Esc and returns focus to the button that opened it', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    await openGroup(user)
    const opener = button('Tra cứu 1–4 từ')
    await user.click(opener)
    expect(openCount()).toBe(1)
    await user.keyboard('{Escape}')
    expect(openCount()).toBe(0)
    expect(document.activeElement).toBe(opener)
  })

  it('does nothing on Esc when no panel is open', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    const before = document.body.innerHTML
    await user.keyboard('{Escape}')
    expect(document.body.innerHTML).toBe(before)
  })

  it('can be reopened after closing', async () => {
    const user = userEvent.setup()
    render(<TodayPage onStartLesson={() => undefined} />)
    await openGroup(user)
    await user.click(button('Bộ thẻ'))
    await user.keyboard('{Escape}')
    await user.click(button('Bộ thẻ'))
    expect(PANELS.deck()).not.toBeNull()
  })

  it('closes the panel when the Today navigation button is pressed while on Today', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openGroup(user)
    await user.click(button('Tra cứu 1–4 từ'))
    expect(PANELS.lookup()).not.toBeNull()
    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(openCount()).toBe(0)
  })

  it('keeps the dismissed placement prompt hidden when Today is pressed again', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Để sau' }))
    expect(screen.queryByRole('button', { name: 'Làm định vị 2 phút' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(screen.queryByRole('button', { name: 'Làm định vị 2 phút' })).toBeNull()
  })

  it('starts closed again after leaving Today and coming back', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openGroup(user)
    await user.click(button('Bộ thẻ'))
    await user.click(screen.getByRole('button', { name: /catalog/i }))
    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(openCount()).toBe(0)
  })
})
