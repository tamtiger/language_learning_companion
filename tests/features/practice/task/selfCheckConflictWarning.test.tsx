import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { isBlocked } from '../../../helpers/aria'

const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === 'workplace-ask-for-help-a2')
if (!lesson?.performanceTask) throw new Error('Fixture missing')
const task = lesson.performanceTask
const words = (count: number) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ')
const SAVE = { name: 'Sang tình huống mới (transfer)' }
const warning = () => screen.queryByText(/Bạn chấm Đạt mọi tiêu chí nhưng bản nháp còn lệch/)

async function retryWith(user: ReturnType<typeof userEvent.setup>, draft: string) {
  useAppStore.setState({
    lessonProgress: { [lesson!.lessonId]: { ...createEmptyLessonProgress(), status: 'in-progress', activePhase: 'retry' } }
  })
  render(<CapabilityTask lesson={lesson!} task={task} />)
  await user.click(screen.getByRole('textbox'))
  await user.paste(draft)
  await user.click(screen.getByRole('button', { name: /chốt bản nháp/i }))
}
const rate = async (user: ReturnType<typeof userEvent.setup>, name: 'Đạt' | 'Chưa đạt', only?: number) => {
  const buttons = screen.getAllByRole('button', { name })
  for (const button of only === undefined ? buttons : buttons.slice(0, only)) await user.click(button)
}

describe('warning when the self-rating disagrees with the self-check', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('warns, with the reason and a reminder that saving is allowed, when everything is rated met on a short draft', async () => {
    const user = userEvent.setup({ delay: null })
    await retryWith(user, words(5))
    expect(warning()).toBeNull()
    await rate(user, 'Đạt')
    const note = warning() as HTMLElement
    expect(note).toBeTruthy()
    expect(note.getAttribute('role')).toBe('status')
    expect(note.textContent).toContain('thiếu từ')
    expect(note.textContent).toContain('Dấu hỏi: 0')
    expect(note.textContent).toContain('vẫn có thể lưu')
  })

  it('does not block saving and saves the learner\'s own ratings', async () => {
    const user = userEvent.setup({ delay: null })
    await retryWith(user, words(5))
    await rate(user, 'Đạt')
    expect(warning()).toBeTruthy()
    expect(isBlocked(screen.getByRole('button', SAVE))).toBe(false)
    await user.click(screen.getByRole('button', SAVE))
    const saved = useAppStore.getState().lessonProgress[lesson!.lessonId].recentAttempts.find((attempt) => attempt.phase === 'retry')
    expect(saved).toBeTruthy()
    expect(Object.keys(saved!.rubric).length).toBe(task.rubric.length)
    expect(Object.values(saved!.rubric).every((state) => state === 'met')).toBe(true)
  })

  it('shows no warning when the draft meets the counts', async () => {
    const user = userEvent.setup({ delay: null })
    await retryWith(user, `${words(45)}?`)
    await rate(user, 'Đạt')
    expect(warning()).toBeNull()
  })

  it('shows no warning until every criterion is rated met', async () => {
    const user = userEvent.setup({ delay: null })
    await retryWith(user, words(5))
    await rate(user, 'Đạt', task.rubric.length - 1)
    expect(warning()).toBeNull()
    await rate(user, 'Chưa đạt', 0)
    await user.click(screen.getAllByRole('button', { name: 'Chưa đạt' })[task.rubric.length - 1])
    expect(warning()).toBeNull()
  })

  it('writes nothing to localStorage for the warning', async () => {
    const user = userEvent.setup({ delay: null })
    await retryWith(user, words(5))
    const before = JSON.stringify({ ...window.localStorage })
    await rate(user, 'Đạt')
    expect(JSON.stringify({ ...window.localStorage })).toBe(before)
  })
})
