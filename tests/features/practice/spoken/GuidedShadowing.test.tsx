import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { LearningLoopV1 } from '@/content/schema'
import { GuidedShadowing } from '@/features/practice/spoken/GuidedShadowing'

describe('GuidedShadowing', () => {
  it('keeps the selected chunk across all 5 steps, allows switching chunks, and fills variation slots interactively', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    const steps: LearningLoopV1['shadowingSteps'] = ['listen', 'chunk-shadow', 'full-shadow', 'delayed-imitation', 'variation']
    const chunks: LearningLoopV1['chunks'] = Array.from({ length: 4 }, (_, index) => ({
      id: `chunk-${index}`,
      function: `func-${index + 1}`,
      text: `Chunk ${index + 1} says ___.`,
      meaning: 'clarify',
      slots: ['detail'],
      modelAudio: { kind: 'speech-synthesis', text: 'Let me clarify.', locale: 'en-US', voiceHints: ['English'] }
    }))
    render(<GuidedShadowing chunks={chunks} steps={steps} onComplete={onComplete} />)
    expect(screen.getByText(/nghe để hiểu ý/i)).toBeTruthy()
    expect(screen.getByText(/chunk 1\/4/i)).toBeTruthy()
    expect(screen.getByText(/bước 1\/5/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /quay lại bước trước/i }).hasAttribute('disabled')).toBe(true)
    expect(screen.queryByText('Chunk 1 says ___.')).toBeNull()

    await user.click(screen.getByRole('button', { name: /hoàn thành bước/i }))
    expect(screen.getByText(/chunk 1\/4/i)).toBeTruthy()
    expect(screen.getByText('Chunk 1 says ___.')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /chọn chunk 2/i }))
    expect(screen.getByText(/chunk 2\/4/i)).toBeTruthy()
    expect(screen.getByText('Chunk 2 says ___.')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /hoàn thành bước/i }))
    await user.click(screen.getByRole('button', { name: /hoàn thành bước/i }))
    expect(screen.getByText(/đợi 3 giây/i)).toBeTruthy()
    expect(screen.queryByText('Chunk 2 says ___.')).toBeNull()

    await user.click(screen.getByRole('button', { name: /hoàn thành bước/i }))
    expect(screen.getByText(/thay dữ kiện/i)).toBeTruthy()
    const slotInput = screen.getByRole('textbox', { name: /slot detail/i })
    await user.type(slotInput, 'payment timeout')
    expect(screen.getByText(/Chunk 2 says payment timeout\./i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /hoàn thành sentence chunks/i }))
    expect(onComplete).toHaveBeenCalledWith(steps)
  })

  it('allows saving the current chunk to SRS in one click when lessonId is provided', async () => {
    const user = userEvent.setup()
    const { useAppStore } = await import('@/shared/hooks/useAppStore')
    useAppStore.getState().resetProgress()
    const chunks: LearningLoopV1['chunks'] = [{
      id: 'stand-chunk-1',
      function: 'completed outcome',
      text: 'Yesterday, I completed ___.',
      meaning: 'Nêu kết quả đã hoàn thành.',
      slots: ['work'],
      modelAudio: { kind: 'speech-synthesis', text: 'Yesterday, I completed validation.', locale: 'en-US', voiceHints: ['English'] }
    }]

    render(<GuidedShadowing lessonId="daily-standup-b1" chunks={chunks} steps={['chunk-shadow']} onComplete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /\+ ôn tập cụm câu này/i }))

    expect(useAppStore.getState().savedCardIds).toContain('chunk:daily-standup-b1:stand-chunk-1')
    expect(screen.getByRole('button', { name: /đã lưu ôn/i })).toBeTruthy()
  })

  it('supports 3-level hint fading (Dễ / Vừa / Khó) and inline micro-dictation practice', async () => {
    const user = userEvent.setup()
    const chunks: LearningLoopV1['chunks'] = [{
      id: 'stand-chunk-1',
      function: 'Nêu blocker',
      text: 'I am waiting for ___ to unblock deployment.',
      meaning: 'Tôi đang chờ ... để mở khóa deployment.',
      slots: ['review'],
      stressPattern: 'WAITing ...',
      modelAudio: {
        kind: 'speech-synthesis',
        text: 'I am waiting for the review to unblock deployment.',
        locale: 'en-US',
        voiceHints: ['English']
      }
    }]

    render(<GuidedShadowing lessonId="daily-standup-b1" chunks={chunks} steps={['chunk-shadow']} onComplete={vi.fn()} />)
    expect(screen.getByText(/I am waiting for ___ to unblock deployment\./i)).toBeTruthy()
    expect(screen.getByLabelText('Bản chép audio')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Vừa' }))
    expect(screen.queryByLabelText('Bản chép audio')).toBeNull()
    expect(screen.getByText(/Gợi ý ý nghĩa:/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Khó' }))
    expect(screen.queryByText(/Stress:/i)).toBeNull()
    expect(screen.getByText(/Tôi đang chờ \.\.\. để mở khóa deployment\./i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /nghe điền nối âm/i }))
    expect(screen.getByLabelText(/điền cụm từ bạn nghe được/i)).toBeTruthy()
  })

  it('scores spoken shadowing word-by-word via fallback transcript input when speech recognition is unavailable', async () => {
    const user = userEvent.setup()
    const chunks: LearningLoopV1['chunks'] = [{
      id: 'stand-chunk-1',
      function: 'Nêu tiến độ',
      text: 'We verified the rollback script.',
      meaning: 'Chúng tôi đã kiểm tra script rollback.',
      slots: [],
      modelAudio: {
        kind: 'speech-synthesis',
        text: 'We verified the rollback script.',
        locale: 'en-US',
        voiceHints: ['English']
      }
    }]

    render(<GuidedShadowing chunks={chunks} steps={['chunk-shadow']} onComplete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /kiểm tra nói từng từ/i }))

    const input = screen.getByLabelText(/nhập hoặc chỉnh câu bạn vừa nói/i)
    await user.type(input, 'We verified rollback script')
    await user.click(screen.getByRole('button', { name: /chấm khớp từng từ/i }))

    expect(screen.getByText(/độ khớp: 80%/i)).toBeTruthy()
    expect(screen.getByText(/4\/5 từ/i)).toBeTruthy()
  })

  it('records local shadowing audio and renders playback element with cleanup on stop/unmount', async () => {
    const user = userEvent.setup()
    const mediaRecorder = await import('@/features/lesson-player/mediaRecorder')
    const dispose = vi.fn()
    const stop = vi.fn().mockResolvedValue('blob:local-shadowing-take')
    const spy = vi.spyOn(mediaRecorder, 'startLocalAudioRecording').mockResolvedValue({ stop, dispose })

    const chunks: LearningLoopV1['chunks'] = [{
      id: 'rec-chunk-1',
      function: 'Nêu tiến độ',
      text: 'We verified the rollback script.',
      meaning: 'Chúng tôi đã kiểm tra script rollback.',
      slots: [],
      modelAudio: {
        kind: 'speech-synthesis',
        text: 'We verified the rollback script.',
        locale: 'en-US',
        voiceHints: ['English']
      }
    }]

    const { unmount } = render(<GuidedShadowing chunks={chunks} steps={['chunk-shadow']} onComplete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /ghi âm để nghe lại/i }))
    expect(spy).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /dừng ghi âm/i }))
    expect(stop).toHaveBeenCalledTimes(1)

    const audio = await screen.findByLabelText(/bản ghi giọng nói của bạn/i)
    expect(audio.getAttribute('src')).toBe('blob:local-shadowing-take')

    unmount()
    spy.mockRestore()
  })

  it('looks up a clicked transcript word inline, saves it to SRS, and switches chunks with Arrow keys', async () => {
    const user = userEvent.setup()
    const { useAppStore } = await import('@/shared/hooks/useAppStore')
    useAppStore.getState().resetProgress()

    const chunks: LearningLoopV1['chunks'] = [
      {
        id: 'chunk-1',
        function: 'Nêu đánh đổi',
        text: 'There is a clear trade-off here.',
        meaning: 'Có sự đánh đổi rõ ràng ở đây.',
        slots: [],
        modelAudio: {
          kind: 'speech-synthesis',
          text: 'There is a clear trade-off here.',
          locale: 'en-US',
          voiceHints: ['English']
        }
      },
      {
        id: 'chunk-2',
        function: 'Chốt bước tiếp theo',
        text: 'Let us follow up tomorrow.',
        meaning: 'Hãy theo sát tiếp vào ngày mai.',
        slots: [],
        modelAudio: {
          kind: 'speech-synthesis',
          text: 'Let us follow up tomorrow.',
          locale: 'en-US',
          voiceHints: ['English']
        }
      }
    ]

    render(<GuidedShadowing lessonId="arch-review" chunks={chunks} steps={['chunk-shadow']} onComplete={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Tra từ: trade-off' }))
    expect(screen.getByText(/sự đánh đổi giữa hai phương án/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /lưu từ "trade-off" vào srs/i }))
    expect(useAppStore.getState().customDecks.some((deck) => deck.cards.some((card) => card.front === 'trade-off'))).toBe(true)

    await user.keyboard('{ArrowRight}')
    expect(screen.getByText(/chunk 2\/2/i)).toBeTruthy()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByText(/chunk 1\/2/i)).toBeTruthy()
  })
})
