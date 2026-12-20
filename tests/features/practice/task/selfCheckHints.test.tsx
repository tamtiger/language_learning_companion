import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { rateAllMet } from '../../../helpers/flow'

function written(lessonId: string) {
  const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === lessonId)
  if (!lesson?.performanceTask || lesson.performanceTask.mode !== 'written') throw new Error('Written fixture missing')
  return { lesson, task: lesson.performanceTask }
}

function open(lessonId: string, phase: 'baseline' | 'performance' = 'baseline') {
  const { lesson, task } = written(lessonId)
  useAppStore.setState({
    lessonProgress: { [lesson.lessonId]: { ...createEmptyLessonProgress(), status: 'in-progress', activePhase: phase === 'baseline' ? null : phase } }
  })
  return render(<CapabilityTask lesson={lesson} task={task} />)
}

/** Writes a 45-word draft in the performance phase and goes through the self-feedback step to the retry phase. */
async function goToRetry(user: ReturnType<typeof userEvent.setup>) {
  open('workplace-ask-for-help-a2', 'performance')
  await user.click(screen.getByRole('textbox'))
  await user.paste(Array.from({ length: 45 }, (_, index) => `word${index}`).join(' '))
  await user.click(screen.getByRole('button', { name: /đối chiếu rubric/i }))
  await rateAllMet(user)
  await user.click(screen.getByRole('button', { name: /lưu self-feedback/i }))
  await screen.findByText('Bài lượt trước (đề khác)', { exact: false })
}

const line = () => screen.getByTestId('self-check')

describe('self-check line under the written draft', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows 0 words of 40-60 for an empty draft and follows typing', async () => {
    const user = userEvent.setup({ delay: null })
    open('workplace-ask-for-help-a2')
    expect(line().textContent).toContain('Tự kiểm: 0 từ (cần 40–60)')
    await user.click(screen.getByRole('textbox'))
    await user.paste('one two three four five')
    expect(line().textContent).toContain('Tự kiểm: 5 từ (cần 40–60)')
  })

  it('shows the question mark count only for a task that asks for one', async () => {
    const user = userEvent.setup({ delay: null })
    open('workplace-ask-for-help-a2')
    expect(line().textContent).toContain('Dấu hỏi: 0')
    await user.click(screen.getByRole('textbox'))
    await user.type(screen.getByRole('textbox'), '?')
    expect(line().textContent).toContain('Dấu hỏi: 1')
  })

  it('does not mention a question mark for a task without a question element', () => {
    open('listen-retro-what-went-wrong-b2')
    expect(line().textContent).toContain('Tự kiểm:')
    expect(line().textContent).not.toContain('Dấu hỏi')
  })

  it('is only a hint: a draft that meets the counts leaves every rubric button unpressed', async () => {
    const user = userEvent.setup({ delay: null })
    await goToRetry(user)
    await user.click(screen.getByRole('textbox'))
    await user.paste(`${Array.from({ length: 45 }, (_, index) => `word${index}`).join(' ')}?`)
    expect(line().textContent).toContain('45 từ')
    await user.click(screen.getByRole('button', { name: /chốt bản nháp/i }))
    const rubricButtons = [...screen.getAllByRole('button', { name: 'Đạt' }), ...screen.getAllByRole('button', { name: 'Chưa đạt' })]
    expect(rubricButtons.length).toBeGreaterThan(0)
    for (const button of rubricButtons) expect(button.getAttribute('aria-pressed')).toBe('false')
  })

  it('keeps the draft out of localStorage after saving the baseline', async () => {
    const user = userEvent.setup({ delay: null })
    open('workplace-ask-for-help-a2')
    await user.click(screen.getByRole('textbox'))
    await user.paste('SENTINEL-DRAFT hello Mai my build fails because the config file is missing and I ran npm install again?')
    await user.click(screen.getByRole('button', { name: /^Lưu (baseline|lượt đầu \(baseline\))$/ }))
    const everything = Object.keys(window.localStorage).map((key) => window.localStorage.getItem(key) ?? '').join('\n')
    expect(everything).not.toContain('SENTINEL-DRAFT')
  })
})
