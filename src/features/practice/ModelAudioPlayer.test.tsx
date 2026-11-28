import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModelAudioPlayer } from './ModelAudioPlayer'

const mocks = vi.hoisted(() => ({ playModelAudio: vi.fn() }))

vi.mock('./model_audio', async () => {
  const actual = await vi.importActual<typeof import('./model_audio')>('./model_audio')
  return { ...actual, availableVoiceCount: () => 2, playModelAudio: mocks.playModelAudio }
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
    mocks.playModelAudio.mockImplementation((_source, _rate, options) => {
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
})
