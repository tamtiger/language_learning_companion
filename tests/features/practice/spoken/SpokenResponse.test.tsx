import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SpokenResponse } from '@/features/practice/spoken/SpokenResponse'
import { isBlocked } from '../../../helpers/aria'

const mocks = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(async () => 'blob:test-audio'),
  dispose: vi.fn()
}))

vi.mock('@/features/lesson-player/mediaRecorder', () => ({
  LocalMediaError: class LocalMediaError extends Error { kind = 'error' },
  startLocalAudioRecording: mocks.start
}))

describe('SpokenResponse measured local capture', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.start.mockResolvedValue({ stop: mocks.stop, dispose: mocks.dispose })
  })

  it('requires an explicit timer start and positive elapsed time before finish', async () => {
    const user = userEvent.setup()
    const onReady = vi.fn()
    render(<SpokenResponse onReady={onReady} />)

    expect(screen.queryByRole('button', { name: /tôi đã nói xong/i })).toBeNull()
    await user.click(screen.getByRole('button', { name: /bắt đầu timer-only/i }))
    const finish = screen.getByRole('button', { name: /tôi đã nói xong/i }) as HTMLButtonElement
    expect(isBlocked(finish)).toBe(true)
    expect(onReady).not.toHaveBeenCalled()

    await waitFor(() => expect(isBlocked(finish)).toBe(false), { timeout: 1_500 })
    await user.click(finish)

    expect(mocks.start).not.toHaveBeenCalled()
    expect(onReady).toHaveBeenCalledWith(expect.objectContaining({ kind: 'spoken', audioUrl: null }))
    expect(onReady.mock.calls[0][0].durationSeconds).toBeGreaterThan(0)
  })

  it('records locally, exposes playback snapshot and resets with cleanup', async () => {
    const user = userEvent.setup()
    const onReady = vi.fn()
    render(<SpokenResponse onReady={onReady} />)

    await user.click(screen.getByRole('button', { name: /bắt đầu ghi âm/i }))
    await screen.findByText(/đang ghi âm cục bộ/i)
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    expect(screen.getByLabelText(/bản ghi cục bộ/i)).toBeTruthy()
    expect(onReady).toHaveBeenCalledWith(expect.objectContaining({ audioUrl: 'blob:test-audio' }))
    await user.click(screen.getByRole('button', { name: /làm lại/i }))
    expect(mocks.dispose).toHaveBeenCalledOnce()
    expect(onReady).toHaveBeenLastCalledWith(null)
  })

  it('does not publish a stale recording when reset wins a pending stop', async () => {
    const user = userEvent.setup()
    const onReady = vi.fn()
    let resolveStop: ((audioUrl: string) => void) | undefined
    mocks.stop.mockImplementationOnce(() => new Promise<string>((resolve) => {
      resolveStop = resolve
    }))
    render(<SpokenResponse onReady={onReady} />)

    await user.click(screen.getByRole('button', { name: /bắt đầu ghi âm/i }))
    await screen.findByText(/đang ghi âm cục bộ/i)
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))
    await user.click(screen.getByRole('button', { name: /làm lại/i }))

    await act(async () => {
      resolveStop?.('blob:stale-audio')
    })

    expect(screen.queryByLabelText(/bản ghi cục bộ/i)).toBeNull()
    expect(onReady).toHaveBeenCalledOnce()
    expect(onReady).toHaveBeenLastCalledWith(null)
  })

  it('does not overwrite a completed timer fallback with a stale microphone error', async () => {
    const user = userEvent.setup()
    let rejectStart: ((error: Error) => void) | undefined
    mocks.start.mockImplementationOnce(() => new Promise((_resolve, reject) => {
      rejectStart = reject
    }))
    render(<SpokenResponse onReady={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /bắt đầu ghi âm/i }))
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))
    expect(screen.getByText(/đã hoàn tất bằng timer-only/i)).toBeTruthy()

    await act(async () => {
      rejectStart?.(new Error('late microphone failure'))
    })

    expect(screen.getByText(/đã hoàn tất bằng timer-only/i)).toBeTruthy()
  })

  it('marks listen-back only after the current recording reaches playback end', async () => {
    const user = userEvent.setup()
    const onListenedBack = vi.fn()
    render(<SpokenResponse onReady={vi.fn()} onListenedBack={onListenedBack} />)

    await user.click(screen.getByRole('button', { name: /bắt đầu ghi âm/i }))
    await screen.findByText(/đang ghi âm cục bộ/i)
    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    const playback = screen.getByLabelText(/bản ghi cục bộ/i)
    fireEvent.play(playback)
    expect(onListenedBack).not.toHaveBeenCalled()
    fireEvent.ended(playback)
    expect(onListenedBack).toHaveBeenCalledOnce()
  })

  it('shows remaining target countdown when targetSeconds is provided', () => {
    render(<SpokenResponse targetSeconds={45} onReady={vi.fn()} />)
    expect(screen.getByText(/mục tiêu 45s/i)).toBeTruthy()
    expect(screen.getByText(/còn 45s/i)).toBeTruthy()
  })

  it('keeps SpeechRecognition off by default and shows live transcript, WPM, and keywords when opted in', async () => {
    const startMock = vi.fn()
    const stopMock = vi.fn()
    class FakeSpeechRecognition {
      continuous = false
      interimResults = false
      lang = ''
      onresult: ((event: unknown) => void) | null = null
      onerror: ((event: unknown) => void) | null = null
      start() {
        startMock()
        queueMicrotask(() => {
          this.onresult?.({
            results: [
              { isFinal: true, 0: { transcript: 'Yesterday I resolved the payment blocker and scheduled deploy.' } }
            ]
          })
        })
      }
      stop() { stopMock() }
      abort() { stopMock() }
    }
    vi.stubGlobal('SpeechRecognition', FakeSpeechRecognition)

    const user = userEvent.setup()
    const onReady = vi.fn()
    render(<SpokenResponse expectedKeywords={['blocker', 'deploy', 'owner']} onReady={onReady} />)

    // Default opt-in is unchecked, SpeechRecognition is not started on timer-only unless checked
    const sttToggle = screen.getByRole('checkbox', { name: /chép lời trực tiếp/i }) as HTMLInputElement
    expect(sttToggle.checked).toBe(false)

    await user.click(sttToggle)
    await user.click(screen.getByRole('button', { name: /bắt đầu timer-only/i }))

    expect(startMock).toHaveBeenCalledOnce()
    await screen.findByLabelText(/bản chép lời trực tiếp/i)
    expect(screen.getByText(/resolved the payment blocker/i)).toBeTruthy()
    expect(screen.getByText(/từ khóa đạt: blocker, deploy/i)).toBeTruthy()

    await waitFor(() => {
      expect(isBlocked(screen.getByRole('button', { name: /tôi đã nói xong/i }))).toBe(false)
    }, { timeout: 1_500 })
    await user.click(screen.getByRole('button', { name: /tôi đã nói xong/i }))

    expect(stopMock).toHaveBeenCalled()
    expect(onReady).toHaveBeenCalledWith(expect.objectContaining({
      kind: 'spoken',
      transcript: 'Yesterday I resolved the payment blocker and scheduled deploy.'
    }))
    vi.unstubAllGlobals()
  })
})
