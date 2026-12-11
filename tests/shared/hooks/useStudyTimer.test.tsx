import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sumLastDays } from '@/domain/progress/studyTime'
import { useStudyTimer } from '@/shared/hooks/useStudyTimer'
import { useAppStore } from '@/shared/hooks/useAppStore'

function setVisibility(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

function Probe({ on }: { on: boolean }) {
  useStudyTimer(on)
  return <span>probe</span>
}

const total = () => sumLastDays(useAppStore.getState().studyLog, new Date(), 7)

describe('useStudyTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setVisibility('visible')
    useAppStore.getState().resetProgress()
  })
  afterEach(() => {
    vi.useRealTimers()
    setVisibility('visible')
  })

  it('cộng phút nguyên khi tab hiển thị và đang ở màn học, không làm tròn phần dư', () => {
    const { unmount } = render(<Probe on />)
    act(() => { vi.advanceTimersByTime(125_000) })
    expect(total()).toBe(2)
    act(() => { vi.advanceTimersByTime(35_000) }) // 40s dư được giữ lại, chưa thành phút
    unmount()
    expect(total()).toBe(2)
  })

  it.each([25, 35])('ẩn/hiện tab liên tục mỗi %is không làm sai tổng phút', (visibleSeconds) => {
    render(<Probe on />)
    for (let i = 0; i < 12; i += 1) {
      act(() => { vi.advanceTimersByTime(visibleSeconds * 1000) })
      act(() => { setVisibility('hidden') })
      act(() => { vi.advanceTimersByTime(10_000) })
      act(() => { setVisibility('visible') })
    }
    expect(total()).toBe(Math.floor((visibleSeconds * 12) / 60)) // 5 và 7 phút
  })

  it('không đếm khi tab ẩn và đếm lại khi hiển thị', () => {
    render(<Probe on />)
    act(() => { setVisibility('hidden') })
    act(() => { vi.advanceTimersByTime(180_000) })
    expect(total()).toBe(0)
    act(() => { setVisibility('visible') })
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(total()).toBe(1)
  })

  it('không đếm khi không ở màn học', () => {
    render(<Probe on={false} />)
    act(() => { vi.advanceTimersByTime(300_000) })
    expect(total()).toBe(0)
  })

  it('đổi sang không hoạt động thì dừng đếm', () => {
    const { rerender } = render(<Probe on />)
    act(() => { vi.advanceTimersByTime(60_000) })
    rerender(<Probe on={false} />)
    act(() => { vi.advanceTimersByTime(300_000) })
    expect(total()).toBe(1)
  })
})
