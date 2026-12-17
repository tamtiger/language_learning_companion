import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModelAudioPlayer } from '@/features/practice/shared/ModelAudioPlayer'

const mocks = vi.hoisted(() => ({ playModelAudio: vi.fn(), voiceCount: vi.fn(() => 2) }))

vi.mock('@/features/practice/shared/modelAudio', async () => {
  const actual = await vi.importActual<typeof import('@/features/practice/shared/modelAudio')>('@/features/practice/shared/modelAudio')
  return { ...actual, availableVoiceCount: () => mocks.voiceCount(), playModelAudio: mocks.playModelAudio }
})

describe('ModelAudioPlayer listening variation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.playModelAudio.mockImplementation(() => () => undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('offers five speeds from 0.75x to 1.25x and labels locale as a synthetic device request', async () => {
    const user = userEvent.setup()
    render(<ModelAudioPlayer source={{
      kind: 'speech-synthesis', text: 'Please recap the decision.', locale: 'en-AU', voiceHints: ['English Australia']
    }} />)

    for (const label of ['0.75×', '0.9×', '1×', '1.15×', '1.25×']) {
      expect(screen.getByRole('button', { name: label })).toBeTruthy()
    }
    expect(screen.getByText(/requested locale.*en-AU/i)).toBeTruthy()
    expect(screen.getByText(/synthetic.*không thay thế human accent sample/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: '0.75×' }))
    expect(screen.getByRole('button', { name: '0.75×' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('supports A-B phrase loop, 3-second shadowing pause, and explicit stop cleanup', () => {
    vi.useFakeTimers()
    const stopPlayback = vi.fn()
    let latestOptions: { onEnded?: () => void; textOverride?: string } | undefined
    mocks.playModelAudio.mockImplementation((_source, _rate, _onStatus, options) => {
      latestOptions = options
      return stopPlayback
    })

    render(<ModelAudioPlayer source={{
      kind: 'speech-synthesis',
      text: 'First clause is ready. Second clause follows.',
      locale: 'en-US',
      voiceHints: ['English']
    }} />)

    fireEvent.click(screen.getByRole('button', { name: 'Đoạn 2' }))
    fireEvent.click(screen.getByRole('button', { name: /lặp a–b/i }))
    fireEvent.click(screen.getByRole('button', { name: /ngắt nhịp 3s/i }))
    fireEvent.click(screen.getByRole('button', { name: /phát mẫu/i }))

    expect(mocks.playModelAudio).toHaveBeenCalledTimes(1)
    expect(latestOptions?.textOverride).toBe('Second clause follows.')

    act(() => {
      latestOptions?.onEnded?.()
    })
    expect(screen.getByText(/tạm nghỉ 3 giây/i)).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(3_000)
    })
    expect(mocks.playModelAudio).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByRole('button', { name: /^dừng$/i }))
    expect(stopPlayback).toHaveBeenCalled()
  })

  it('stops owned playback when the source changes and when the player unmounts', async () => {
    const user = userEvent.setup()
    const stopFirst = vi.fn()
    const stopSecond = vi.fn()
    mocks.playModelAudio.mockReturnValueOnce(stopFirst).mockReturnValueOnce(stopSecond)
    const firstSource = {
      kind: 'speech-synthesis' as const,
      text: 'First model.',
      locale: 'en-AU',
      voiceHints: ['English Australia']
    }
    const secondSource = { ...firstSource, text: 'Second model.' }
    const { rerender, unmount } = render(<ModelAudioPlayer source={firstSource} />)

    await user.click(screen.getByRole('button', { name: /phát mẫu/i }))
    rerender(<ModelAudioPlayer source={secondSource} />)
    expect(stopFirst).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: /phát mẫu/i }))
    unmount()
    expect(stopSecond).toHaveBeenCalledOnce()
  })

  it('shows the engine status instead of claiming playback on click', async () => {
    const user = userEvent.setup()
    let report: ((status: { state: string; message: string; voice?: { name: string; local: boolean } }) => void) | undefined
    mocks.playModelAudio.mockImplementation((_source, _rate, onStatus) => {
      report = onStatus
      return () => undefined
    })
    render(<ModelAudioPlayer source={{
      kind: 'speech-synthesis', text: 'Please recap.', locale: 'en-GB', voiceHints: ['English']
    }} />)

    await user.click(screen.getByRole('button', { name: /phát mẫu/i }))
    expect(screen.queryByText(/đang phát mẫu/i)).toBeNull()

    act(() => report?.({ state: 'loading-voices', message: 'Đang nạp giọng đọc của thiết bị…' }))
    expect(screen.getByText(/đang nạp giọng đọc/i)).toBeTruthy()

    act(() => report?.({ state: 'playing', message: 'Đang phát mẫu.', voice: { name: 'English UK Local', local: true } }))
    expect(screen.getByText('Đang phát mẫu.')).toBeTruthy()
    expect(screen.getByText(/English UK Local.*tại máy/i)).toBeTruthy()

    act(() => report?.({ state: 'error', message: 'Không phát được audio mẫu.', voice: { name: 'English UK Network', local: false } }))
    expect(screen.getByText('Không phát được audio mẫu.')).toBeTruthy()
    expect(screen.getByText(/English UK Network.*cần mạng/i)).toBeTruthy()
  })

  it('updates the voice count when the browser finishes loading voices', () => {
    const synth = Object.assign(new EventTarget(), { getVoices: () => [], speak: vi.fn(), cancel: vi.fn() })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth })
    let count = 0
    mocks.voiceCount.mockImplementation(() => count)
    render(<ModelAudioPlayer source={{
      kind: 'speech-synthesis', text: 'Please recap.', locale: 'en-GB', voiceHints: ['English']
    }} />)
    expect(screen.getByText(/0 voice khả dụng/i)).toBeTruthy()

    count = 3
    act(() => { synth.dispatchEvent(new Event('voiceschanged')) })
    expect(screen.getByText(/3 voice khả dụng/i)).toBeTruthy()
  })

  it('toggles playback on Spacebar when keyboard shortcuts are enabled and focus is not in an input', () => {
    const stopPlayback = vi.fn()
    mocks.playModelAudio.mockReturnValue(stopPlayback)

    render(
      <div>
        <input aria-label="Ghi chú" />
        <ModelAudioPlayer
          enableKeyboardShortcuts
          source={{
            kind: 'speech-synthesis',
            text: 'Check staging logs.',
            locale: 'en-US',
            voiceHints: ['English']
          }}
        />
      </div>
    )

    const noteInput = screen.getByLabelText('Ghi chú')
    noteInput.focus()
    fireEvent.keyDown(noteInput, { code: 'Space', key: ' ' })
    expect(mocks.playModelAudio).not.toHaveBeenCalled()

    noteInput.blur()
    fireEvent.keyDown(document.body, { code: 'Space', key: ' ' })
    expect(mocks.playModelAudio).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(document.body, { code: 'Space', key: ' ' })
    expect(stopPlayback).toHaveBeenCalledTimes(1)
  })
})
