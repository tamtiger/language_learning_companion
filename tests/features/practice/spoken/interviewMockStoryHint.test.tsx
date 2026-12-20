import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as media from '@/features/lesson-player/mediaRecorder'
import { InterviewMockSession } from '@/features/practice/spoken/InterviewMockSession'
import { useAppStore } from '@/shared/hooks/useAppStore'

vi.mock('@/features/lesson-player/mediaRecorder', async (original) => ({
  ...(await original<typeof import('@/features/lesson-player/mediaRecorder')>()),
  getBrowserMediaSupport: () => 'supported',
  startLocalAudioRecording: vi.fn()
}))

async function startMockAndGoToQuestion(index: number) {
  vi.mocked(media.startLocalAudioRecording).mockResolvedValue({ stop: vi.fn(async () => 'blob:x'), dispose: vi.fn() })
  render(<InterviewMockSession onBack={() => undefined} />)
  fireEvent.click(screen.getByRole('checkbox'))
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Bắt đầu 20 phút/ })) })
  for (let step = 0; step < index; step += 1) fireEvent.click(screen.getByRole('button', { name: 'Câu tiếp theo' }))
}

describe('Mock interview story hint', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows no hint while the bank has no story of the question competency', async () => {
    await startMockAndGoToQuestion(6)
    expect(screen.getByText(/Câu 7\/8 - mentoring/)).toBeTruthy()
    expect(screen.queryByText(/Story gợi ý từ story bank/)).toBeNull()
  })

  it('shows the matching story label on question 7 once the bank has a mentoring story', async () => {
    const saved = useAppStore.getState().saveStarStory({
      label: 'Onboarding a new hire', competency: 'mentoring', situation: 'S', task: 'T', action: 'A', result: 'R'
    })
    expect(saved.ok).toBe(true)
    await startMockAndGoToQuestion(6)
    expect(screen.getByText('Story gợi ý từ story bank: Onboarding a new hire')).toBeTruthy()
  })

  it('does not show a mentoring story on a question of another competency', async () => {
    useAppStore.getState().saveStarStory({
      label: 'Onboarding a new hire', competency: 'mentoring', situation: 'S', task: 'T', action: 'A', result: 'R'
    })
    await startMockAndGoToQuestion(0)
    expect(screen.queryByText(/Story gợi ý từ story bank/)).toBeNull()
  })
})
