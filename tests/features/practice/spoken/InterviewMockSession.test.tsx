import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as media from '@/features/lesson-player/mediaRecorder'
import { InterviewMockSession } from '@/features/practice/spoken/InterviewMockSession'
import { TodayPage } from '@/features/today/TodayPage'
import { localDateKey } from '@/domain/progress/srs'
import { useAppStore } from '@/shared/hooks/useAppStore'

vi.mock('@/features/lesson-player/mediaRecorder', async (original) => ({
  ...(await original<typeof import('@/features/lesson-player/mediaRecorder')>()),
  getBrowserMediaSupport: () => 'supported',
  startLocalAudioRecording: vi.fn()
}))

function deferredSession() {
  let resolve!: (value: media.LocalAudioSession) => void
  const promise = new Promise<media.LocalAudioSession>((done) => { resolve = done })
  const fake = { stop: vi.fn(async () => 'blob:x'), dispose: vi.fn() }
  vi.mocked(media.startLocalAudioRecording).mockReturnValueOnce(promise)
  return { fake, resolve: () => resolve(fake) }
}

describe('InterviewMockSession micro', () => {
  beforeEach(() => {
    vi.mocked(media.startLocalAudioRecording).mockReset()
    useAppStore.getState().resetProgress()
  })

  it('bấm đúp Bắt đầu chỉ xin micro một lần', async () => {
    const pending = deferredSession()
    render(<InterviewMockSession onBack={() => undefined} />)
    fireEvent.click(screen.getByRole('checkbox'))
    const start = screen.getByRole('button', { name: /Bắt đầu 20 phút/ })
    await act(async () => { fireEvent.click(start); fireEvent.click(start) })
    expect(media.startLocalAudioRecording).toHaveBeenCalledTimes(1)
    await act(async () => { pending.resolve() })
    expect(pending.fake.dispose).not.toHaveBeenCalled()
  })

  it('gỡ component khi đang chờ micro thì dispose session ngay khi có', async () => {
    const pending = deferredSession()
    const view = render(<InterviewMockSession onBack={() => undefined} />)
    fireEvent.click(screen.getByRole('checkbox'))
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Bắt đầu 20 phút/ })) })
    view.unmount()
    await act(async () => { pending.resolve() })
    expect(pending.fake.dispose).toHaveBeenCalledTimes(1)
  })
})

describe('InterviewMockSession', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useAppStore.getState().resetProgress()
  })
  afterEach(() => vi.useRealTimers())

  it('đếm ngược, tự chấm 5 tiêu chí và chỉ lưu metadata vào interviewMocks', async () => {
    render(<InterviewMockSession onBack={() => undefined} />)
    fireEvent.click(screen.getByRole('radio', { name: /Giải thích thiết kế 10 phút/ }))
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Bắt đầu 10 phút/ })) })
    expect(screen.getByRole('timer').textContent).toContain('10:00')

    await act(async () => { vi.advanceTimersByTime(65_000) })
    expect(screen.getByRole('timer').textContent).toContain('08:55')

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Kết thúc và tự chấm/ })) })
    const save = screen.getByRole('button', { name: /Lưu kết quả/ }) as HTMLButtonElement
    expect(save.disabled).toBe(true)

    for (const name of ['structure', 'ownAction', 'result', 'fluency', 'timing']) {
      const radios = document.querySelectorAll(`input[name="rubric-${name}"]`)
      fireEvent.click(radios[2])
    }
    expect(save.disabled).toBe(false)
    fireEvent.click(save)

    const mocks = useAppStore.getState().interviewMocks
    expect(mocks).toHaveLength(1)
    expect(Object.keys(mocks[0]).sort()).toEqual(['at', 'durationSec', 'id', 'kind', 'passed', 'recorded', 'rubricMax', 'rubricTotal'])
    expect(mocks[0]).toMatchObject({ kind: 'design-10', durationSec: 65, rubricTotal: 10, rubricMax: 10, passed: true, recorded: false })
    expect(screen.getByRole('status').textContent).toContain('Đạt')
  })

  it('star-20 hiển thị 8 câu hỏi theo thứ tự', async () => {
    render(<InterviewMockSession onBack={() => undefined} />)
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Bắt đầu 20 phút/ })) })
    expect(screen.getByText(/Câu 1\/8/)).toBeTruthy()
    const live = document.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toContain('Câu 1/8')
    fireEvent.click(screen.getByRole('button', { name: /Câu tiếp theo/ }))
    expect(live?.textContent).toContain('Câu 2/8')
    for (let i = 0; i < 6; i += 1) fireEvent.click(screen.getByRole('button', { name: /Câu tiếp theo/ }))
    expect(screen.getByText(/Câu 8\/8/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Câu tiếp theo/ })).toBeNull()
  })
})

describe('Today: thời gian học thật', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('hiển thị tuần này và 7 ngày gần nhất', () => {
    useAppStore.setState({ studyLog: { [localDateKey(new Date())]: 25 } })
    render(<TodayPage onStartLesson={() => undefined} />)
    expect(screen.getByTestId('study-minutes').textContent).toBe('Học thật: tuần này 25/240 phút · 7 ngày gần nhất 25 phút')
  })
})
