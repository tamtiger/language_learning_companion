import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createEmptyLessonProgress,
  type AttemptEvidence,
  type AttemptPhase
} from '@/domain/progress/progress'
import { estimateSessionMinutes } from '@/domain/learning/sessions'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

describe('TodayPage job-first shortcuts', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  function createAttempt(phase: AttemptPhase): AttemptEvidence {
    return {
      attemptId: `attempt-${phase}`,
      lessonId: 'meeting-disagree-and-recap-b2',
      taskId: 'meeting-disagree-and-recap-task',
      capabilityId: 'international-meetings',
      phase,
      attemptedAt: '2026-08-21T00:00:00.000Z',
      durationSeconds: 60,
      wordCount: null,
      rubric: { clarity: 'met' },
      independence: {
        usedVietnamese: false,
        usedTranslation: false,
        usedModelAnswer: false,
        hintCount: 0,
        preparationSeconds: 15
      },
      completed: true
    }
  }

  it('frames the recommendation as a three-stage daily mission and separates the 3–5 minute quick session', async () => {
    const user = userEvent.setup()
    const onStartQuickPractice = vi.fn()
    render(<TodayPage onStartLesson={() => undefined} onStartQuickPractice={onStartQuickPractice} />)

    expect(screen.getByRole('heading', { name: /nhiệm vụ hôm nay/i })).toBeTruthy()
    expect(screen.getByText(/tình huống đầy đủ 10–15 phút/i)).toBeTruthy()
    expect(screen.getByRole('heading', { name: /phiên nhanh 3–5 phút/i })).toBeTruthy()
    expect(screen.getByText('Thử sức')).toBeTruthy()
    expect(screen.getByText('Luyện & sửa')).toBeTruthy()
    expect(screen.getByText('Vận dụng mới')).toBeTruthy()
    expect(screen.getByText(/mở lịch ôn đúng lúc/i)).toBeTruthy()

    const progress = screen.getByRole('progressbar', { name: /tiến trình nhiệm vụ/i })
    expect(progress.getAttribute('value')).toBe('0')
    expect(progress.getAttribute('max')).toBe('3')

    await user.click(screen.getByRole('button', { name: /bắt đầu phiên nhanh/i }))
    expect(onStartQuickPractice).toHaveBeenCalledWith('workplace-give-and-receive-feedback-b1')
  })

  it('shows the T2–CN streak strip and launches the 3-minute SRS review and custom deck modal', async () => {
    const user = userEvent.setup()
    const onStartSrsReview = vi.fn()
    useAppStore.getState().toggleSavedCard('chunk:daily-standup-b1:stand-chunk-1')
    useAppStore.getState().recordDailyStudyActivity(new Date())

    render(
      <TodayPage
        onStartLesson={() => undefined}
        onStartQuickPractice={() => undefined}
        onStartSrsReview={onStartSrsReview}
      />
    )

    expect(screen.getByLabelText(/chuỗi ngày học trong tuần/i)).toBeTruthy()
    expect(screen.getByText('T2')).toBeTruthy()
    expect(screen.getByText('CN')).toBeTruthy()
    expect(screen.getByText(/1 ngày liên tiếp/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /ôn thẻ srs/i }))
    expect(onStartSrsReview).toHaveBeenCalledOnce()
  })

  it('launches the 60-45-30s fluency drill when clicked from the quick session card', async () => {
    const user = userEvent.setup()
    const onStartFluencyDrill = vi.fn()
    render(
      <TodayPage
        onStartLesson={() => undefined}
        onStartQuickPractice={() => undefined}
        onStartFluencyDrill={onStartFluencyDrill}
      />
    )

    await user.click(screen.getByRole('button', { name: /phản xạ 60–45–30s/i }))
    expect(onStartFluencyDrill).toHaveBeenCalledWith('workplace-give-and-receive-feedback-b1')
  })

  it('exposes Quick Placement/Test-out modal and Bring Your Own Material launch button', async () => {
    const user = userEvent.setup()
    const onStartCustomMaterial = vi.fn()
    render(
      <TodayPage
        onStartLesson={() => undefined}
        onStartCustomMaterial={onStartCustomMaterial}
      />
    )

    await user.click(screen.getByRole('button', { name: /học từ tài liệu của bạn/i }))
    expect(onStartCustomMaterial).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: /định vị \/ vượt cấp/i }))
    expect(screen.getByRole('heading', { name: /định vị trình độ & kiểm tra vượt cấp/i })).toBeTruthy()
  })

  it('toggles a non-blocking quick study guide (? Cách học) with direct shortcuts and clean close', async () => {
    const user = userEvent.setup()
    const onOpenSettings = vi.fn()
    render(
      <TodayPage
        onStartLesson={() => undefined}
        onOpenSettings={onOpenSettings}
      />
    )

    expect(screen.queryByRole('heading', { name: /hướng dẫn sử dụng nhanh/i })).toBeNull()
    await user.click(screen.getByRole('button', { name: /\? cách học/i }))
    expect(screen.getByRole('heading', { name: /hướng dẫn sử dụng nhanh/i })).toBeTruthy()
    expect(screen.getByText(/lần đầu \(2 phút\)/i)).toBeTruthy()
    expect(screen.getByText(/rảnh 3–5 phút/i)).toBeTruthy()
    expect(screen.getByText(/rảnh 10–15 phút & nâng cao/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /mở cài đặt ai coach/i }))
    expect(onOpenSettings).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: /đóng hướng dẫn sử dụng/i }))
    expect(screen.queryByRole('heading', { name: /hướng dẫn sử dụng nhanh/i })).toBeNull()
  })

  it('derives mission progress from the durable current phase', () => {
    useAppStore.setState({
      lessonProgress: {
        'meeting-disagree-and-recap-b2': {
          ...createEmptyLessonProgress(),
          status: 'in-progress',
          activePhase: 'transfer',
          attemptCount: 2,
          recentAttempts: []
        }
      }
    })

    render(<TodayPage onStartLesson={() => undefined} />)

    const progress = screen.getByRole('progressbar', { name: /tiến trình nhiệm vụ/i })
    expect(progress.getAttribute('value')).toBe('2')
    expect(screen.getByText('2/3 chặng')).toBeTruthy()
    expect(screen.getByText('Tiếp theo: Vận dụng mới')).toBeTruthy()
  })

  describe('session commitment', () => {
    const lessonById = (id: string) => {
      const lesson = useAppStore.getState().lessons.find((item) => item.lessonId === id)
      if (!lesson) throw new Error('Missing lesson ' + id)
      return lesson
    }

    it('tells a new learner how long session 1 takes', () => {
      render(<TodayPage onStartLesson={() => undefined} />)

      const card = screen.getByRole('heading', { name: /nhiệm vụ hôm nay/i }).closest('section')
      expect(card).toBeTruthy()
      const lesson = lessonById('workplace-ask-for-help-a2')
      const minutes = Math.ceil(estimateSessionMinutes(lesson)[0])
      expect(within(card as HTMLElement).getByText(new RegExp('Phiên 1/3 · Thử sức và học · khoảng ' + minutes + ' phút'))).toBeTruthy()
    })

    it('commits to session 3 and its shorter length after the learner reached transfer', () => {
      const lesson = lessonById('workplace-ask-for-help-a2')
      useAppStore.setState({
        lessonProgress: {
          [lesson.lessonId]: { ...createEmptyLessonProgress(), status: 'in-progress', activePhase: 'transfer', attemptCount: 2 }
        }
      })
      render(<TodayPage onStartLesson={() => undefined} />)

      const minutes = Math.ceil(estimateSessionMinutes(lesson)[2])
      expect(screen.getByText(new RegExp('Phiên 3/3 · Vận dụng mới · khoảng ' + minutes + ' phút'))).toBeTruthy()
    })

    it('shows only the review length for a due review', () => {
      const lesson = lessonById('workplace-ask-for-help-a2')
      useAppStore.setState({
        lessonProgress: {
          [lesson.lessonId]: { ...createEmptyLessonProgress(), status: 'completed', transferCompleted: true, attemptCount: 3, nextReviewAt: '2000-01-01T00:00:00.000Z' }
        }
      })
      render(<TodayPage onStartLesson={() => undefined} />)

      const minutes = Math.ceil(estimateSessionMinutes(lesson)[2])
      expect(screen.getByText(new RegExp('Ôn lại · khoảng ' + minutes + ' phút'))).toBeTruthy()
    })
  })

  it('uses a single evidence-linked checkpoint for a due review', () => {
    useAppStore.setState({
      lessonProgress: {
        'meeting-disagree-and-recap-b2': {
          ...createEmptyLessonProgress(),
          status: 'completed',
          transferCompleted: true,
          attemptCount: 3,
          recentAttempts: [
            createAttempt('baseline'),
            createAttempt('retry'),
            createAttempt('transfer')
          ],
          nextReviewAt: '2000-01-01T00:00:00.000Z'
        }
      }
    })

    render(<TodayPage onStartLesson={() => undefined} />)

    const progress = screen.getByRole('progressbar', { name: /tiến trình nhiệm vụ/i })
    expect(progress.getAttribute('value')).toBe('0')
    expect(progress.getAttribute('max')).toBe('1')
    expect(screen.getByText('0/1 chặng')).toBeTruthy()
    expect(screen.getByText('Tiếp theo: Ôn lại')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ôn lại ngay' })).toBeTruthy()
  })

  it('shows all six work intents and exposes spoken support before opening a lesson', () => {
    render(<TodayPage onStartLesson={() => undefined} />)

    const workIntentList = screen.getByRole('list', { name: /việc bạn cần luyện/i })
    expect(within(workIntentList).getAllByRole('button')).toHaveLength(6)

    const meeting = within(workIntentList).getByRole('button', { name: /luyện standup hoặc meeting/i })
    expect(within(meeting).getByText('Join a meeting and ask someone to repeat (A2)')).toBeTruthy()
    expect(within(meeting).getByText('Sentence chunks')).toBeTruthy()
    expect(within(meeting).getByText('Luyện phát âm')).toBeTruthy()

    const reading = within(workIntentList).getByRole('button', { name: /đọc docs hoặc logs/i })
    expect(within(reading).getByText('Viết đầu ra công việc')).toBeTruthy()
  })

  it('moves the meeting intent up to B1 once the A2 entry is completed', async () => {
    const user = userEvent.setup()
    const onStartLesson = vi.fn()
    useAppStore.setState({
      lessonProgress: { 'meeting-join-and-repeat-a2': { ...createEmptyLessonProgress(), status: 'completed' } }
    })
    render(<TodayPage onStartLesson={onStartLesson} />)

    await user.click(screen.getByRole('button', { name: /luyện standup hoặc meeting/i }))

    expect(onStartLesson).toHaveBeenCalledWith('daily-standup-b1', undefined)
  })

  it('opens the A2 meeting entry from the meeting intent on first run', async () => {
    const user = userEvent.setup()
    const onStartLesson = vi.fn()
    render(<TodayPage onStartLesson={onStartLesson} />)

    await user.click(screen.getByRole('button', { name: /luyện standup hoặc meeting/i }))

    expect(onStartLesson).toHaveBeenCalledWith('meeting-join-and-repeat-a2', undefined)
  })

  it('prefers an in-progress lesson within the selected work intent', async () => {
    const user = userEvent.setup()
    const onStartLesson = vi.fn()
    useAppStore.setState({
      lessonProgress: {
        'meeting-disagree-and-recap-b2': {
          ...createEmptyLessonProgress(),
          status: 'in-progress',
          activePhase: 'input'
        }
      }
    })
    render(<TodayPage onStartLesson={onStartLesson} />)

    const meeting = screen.getByRole('button', { name: /luyện standup hoặc meeting/i })
    expect(within(meeting).getByText('Tiếp tục')).toBeTruthy()
    expect(within(meeting).getByText('Disagree and recap in an international meeting')).toBeTruthy()
    await user.click(meeting)

    expect(onStartLesson).toHaveBeenCalledWith('meeting-disagree-and-recap-b2', 'continue')
  })

  it('starts a history-preserving repeat cycle from a completed work intent', async () => {
    const user = userEvent.setup()
    const onStartLesson = vi.fn()
    const lessons = useAppStore.getState().lessons
    const repeatedLesson = lessons.find((lesson) =>
      lesson.performanceTask && lesson.capabilities.includes('international-meetings')
    )
    if (!repeatedLesson) throw new Error('Repeat fixture missing')
    const previousAttempts = (['baseline', 'retry', 'transfer'] as const).map((phase) => ({
      ...createAttempt(phase),
      lessonId: repeatedLesson.lessonId,
      taskId: repeatedLesson.performanceTask?.id ?? 'missing-task'
    }))
    useAppStore.setState({
      lessonProgress: Object.fromEntries(lessons.map((lesson) => [
        lesson.lessonId,
        {
          ...createEmptyLessonProgress(),
          status: 'completed',
          attemptCount: lesson.lessonId === repeatedLesson.lessonId ? 4 : 1,
          recentAttempts: lesson.lessonId === repeatedLesson.lessonId ? previousAttempts : [],
          transferCompleted: true,
          nextReviewAt: '2099-01-01T00:00:00.000Z'
        }
      ]))
    })
    render(<TodayPage onStartLesson={onStartLesson} />)

    const meeting = screen.getByRole('button', { name: /luyện standup hoặc meeting/i })
    expect(within(meeting).getByText('Luyện lại')).toBeTruthy()
    await user.click(meeting)
    await user.click(screen.getByRole('button', { name: /xác nhận luyện lại/i }))

    expect(onStartLesson).toHaveBeenCalledWith(repeatedLesson.lessonId, 'continue')
    expect(useAppStore.getState().lessonProgress[repeatedLesson.lessonId]).toMatchObject({
      status: 'in-progress',
      attemptCount: 4,
      recentAttempts: previousAttempts,
      transferCompleted: false,
      nextReviewAt: '2099-01-01T00:00:00.000Z'
    })
    const missionProgress = screen.getByRole('progressbar', { name: /tiến trình nhiệm vụ/i })
    expect(missionProgress.getAttribute('value')).toBe('0')
    expect(screen.getByText('0/3 chặng')).toBeTruthy()
    expect(screen.getByText('Tiếp theo: Thử sức')).toBeTruthy()
  })
})
