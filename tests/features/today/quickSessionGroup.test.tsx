import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const NAMES = [
  /^(Thử ôn thẻ gợi ý|Ôn thẻ SRS)/,
  /^Bộ thẻ$/,
  /^Bắt đầu phiên nhanh/,
  /Phản xạ 60–45–30s/,
  /Tra cứu 1–4 từ/,
  /Định vị \/ Vượt cấp/,
  /Học từ tài liệu của bạn/,
  /^Mock T7/
]

function setup() {
  const handlers = {
    onStartLesson: vi.fn(),
    onStartQuickPractice: vi.fn(),
    onStartSrsReview: vi.fn(),
    onStartFluencyDrill: vi.fn(),
    onStartCustomMaterial: vi.fn(),
    onStartInterviewMock: vi.fn()
  }
  const view = render(<TodayPage {...handlers} />)
  return { handlers, view }
}

const group = () => document.querySelector('main details, section details') as HTMLDetailsElement

describe('Today quick session group', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('keeps all eight quick buttons inside one closed details element', () => {
    setup()
    const details = document.querySelector('details[data-quick-group]') as HTMLDetailsElement
    expect(details).toBeTruthy()
    expect(details.open).toBe(false)
    for (const name of NAMES) {
      const button = screen.getByRole('button', { name })
      expect(details.contains(button)).toBe(true)
    }
  })

  it('has exactly one primary mission button outside every details, and it starts the mission lesson', async () => {
    const user = userEvent.setup()
    const { handlers } = setup()
    const primary = screen.getByRole('button', { name: /^(Ôn lại ngay|Tiếp tục bài đang dở|Bắt đầu lượt thử|Mở bài)/ })
    expect(primary.closest('details')).toBeNull()
    expect(screen.getAllByRole('button', { name: /^(Ôn lại ngay|Tiếp tục bài đang dở|Bắt đầu lượt thử|Mở bài)/ })).toHaveLength(1)
    await user.click(primary)
    expect(handlers.onStartLesson).toHaveBeenCalledTimes(1)
    expect(handlers.onStartLesson.mock.calls[0][0]).toBeTruthy()
  })

  it('shows the due-card count, or the suggested phrase count, in the summary', () => {
    setup()
    const summary = (document.querySelector('details[data-quick-group] > summary') as HTMLElement)
    expect(summary.textContent).toMatch(/\d+ cụm gợi ý/)
    useAppStore.getState().toggleSavedCard('chunk:daily-standup-b1:stand-chunk-1')
    cleanup()
    setup()
    expect((document.querySelector('details[data-quick-group] > summary') as HTMLElement).textContent).toMatch(/\d+ thẻ đến hạn/)
  })

  it('calls the original handlers once the group is open', async () => {
    const user = userEvent.setup()
    const { handlers } = setup()
    await user.click(document.querySelector('details[data-quick-group] > summary') as HTMLElement)
    expect(group()).toBeTruthy()
    await user.click(screen.getByRole('button', { name: NAMES[0] }))
    await user.click(screen.getByRole('button', { name: NAMES[2] }))
    await user.click(screen.getByRole('button', { name: NAMES[3] }))
    await user.click(screen.getByRole('button', { name: NAMES[6] }))
    await user.click(screen.getByRole('button', { name: NAMES[7] }))
    expect(handlers.onStartSrsReview).toHaveBeenCalledTimes(1)
    expect(handlers.onStartQuickPractice).toHaveBeenCalledTimes(1)
    expect(handlers.onStartFluencyDrill).toHaveBeenCalledTimes(1)
    expect(handlers.onStartCustomMaterial).toHaveBeenCalledTimes(1)
    expect(handlers.onStartInterviewMock).toHaveBeenCalledTimes(1)
  })

  it('opens the deck, lookup and placement panels from the group', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(document.querySelector('details[data-quick-group] > summary') as HTMLElement)
    await user.click(screen.getByRole('button', { name: NAMES[1] }))
    expect(screen.getByRole('dialog', { name: /tạo bộ thẻ/i })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: NAMES[4] }))
    expect(screen.getByRole('heading', { name: /tra cứu/i })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: NAMES[5] }))
    expect(screen.getByRole('heading', { name: /Định vị trình độ & Kiểm tra vượt cấp/ })).toBeTruthy()
  })

  it('makes "Phiên nhanh 3–5 phút" a level 3 heading inside the group, and only the mission a level 2 heading near the top', () => {
    setup()
    const heading = screen.getByRole('heading', { level: 3, name: /phiên nhanh 3–5 phút/i })
    expect(heading.closest('details[data-quick-group]')).toBeTruthy()
    const mission = screen.getByRole('heading', { level: 2, name: 'Nhiệm vụ hôm nay' })
    const grid = mission.closest('.grid') as HTMLElement
    const levelTwo = within(grid).getAllByRole('heading', { level: 2 })
    expect(levelTwo.map((item) => item.textContent)).toEqual(['Nhiệm vụ hôm nay'])
  })
})
