import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { LearnerOutput } from '@/features/practice/task/LearnerOutput'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { rateAllMet } from '../../../helpers/flow'

function written(lessonId: string) {
  const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === lessonId)
  if (!lesson?.performanceTask || lesson.performanceTask.mode !== 'written') throw new Error('Written fixture missing')
  return { lesson, task: lesson.performanceTask }
}

const words = (count: number) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ')

describe('learner output labels across performance, self-feedback and retry', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('labels the earlier answer and the model of the earlier prompt at retry, but not at self-feedback', async () => {
    const user = userEvent.setup({ delay: null })
    const { lesson, task } = written('workplace-ask-for-help-a2')
    useAppStore.setState({
      lessonProgress: { [lesson.lessonId]: { ...createEmptyLessonProgress(), status: 'in-progress', activePhase: 'performance' } }
    })
    render(<CapabilityTask lesson={lesson} task={task} />)

    await user.click(screen.getByRole('textbox'))
    await user.paste(words(45))
    await user.click(screen.getByRole('button', { name: /đối chiếu rubric/i }))

    expect(await screen.findByText(/Output của bạn/)).toBeTruthy()
    expect(screen.queryByText(/Bài lượt trước/)).toBeNull()

    await rateAllMet(user)
    await user.click(screen.getByRole('button', { name: /lưu self-feedback/i }))

    expect(await screen.findByText('Bài lượt trước (đề khác)', { exact: false })).toBeTruthy()
    expect(screen.queryByText(/Output của bạn/)).toBeNull()
    expect(screen.getByText('Mẫu của đề lượt trước (để đối chiếu)')).toBeTruthy()
    expect(screen.queryByText(/Model để đối chiếu/)).toBeNull()
  })

  it('labels a recorded spoken answer the same way when a label is given', () => {
    render(<LearnerOutput label="Bài lượt trước (đề khác)" snapshot={{ kind: 'spoken', audioUrl: null, durationSeconds: 30 } as never} />)
    expect(screen.getByText(/Bài lượt trước \(đề khác\)/)).toBeTruthy()
    expect(screen.queryByText(/Output của bạn/)).toBeNull()
  })

  it('keeps the default label when none is given', () => {
    render(<LearnerOutput snapshot={{ kind: 'written', text: 'hello' } as never} />)
    expect(screen.getByText(/Output của bạn/)).toBeTruthy()
  })
})
