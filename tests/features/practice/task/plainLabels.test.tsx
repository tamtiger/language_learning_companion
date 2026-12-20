import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { createEmptyLessonProgress, type LessonProgress } from '@/domain/progress/progress'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { TodayPage } from '@/features/today/TodayPage'
import { useAppStore } from '@/shared/hooks/useAppStore'

const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === 'workplace-ask-for-help-a2')
if (!lesson?.performanceTask) throw new Error('Fixture missing')
const task = lesson.performanceTask

function renderPhase(progress: Partial<LessonProgress>) {
  useAppStore.setState({ lessonProgress: { [lesson!.lessonId]: { ...createEmptyLessonProgress(), ...progress } } })
  return render(<CapabilityTask lesson={lesson!} task={task} />)
}

const OLD = [/^Lưu baseline$/, /^Sang transfer$/, /^Hoàn thành transfer$/, /^Lưu review$/]

describe('plain labels', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('names the streak box "Ngày có học" on Today', () => {
    render(<TodayPage onStartLesson={() => undefined} />)
    const box = screen.getByLabelText('Chuỗi ngày học trong tuần')
    expect(box.textContent).toContain('Ngày có học')
    expect(box.textContent).not.toContain('Ôn thẻ / bài')
  })

  it('names the catalog filter "Kỹ năng"', () => {
    render(<CatalogPage onStartLesson={() => undefined} />)
    expect(screen.getByLabelText('Kỹ năng')).toBeTruthy()
    expect(screen.queryByLabelText('Capability')).toBeNull()
  })

  it('names the baseline button in plain words', () => {
    renderPhase({ status: 'in-progress', activePhase: null })
    expect(screen.getByRole('button', { name: 'Lưu lượt đầu (baseline)' })).toBeTruthy()
    for (const old of OLD) expect(screen.queryByRole('button', { name: old })).toBeNull()
  })

  it('names the retry and transfer buttons in plain words', () => {
    const retry = renderPhase({ status: 'in-progress', activePhase: 'retry' })
    expect(screen.getByRole('button', { name: 'Sang tình huống mới (transfer)' })).toBeTruthy()
    retry.unmount()
    renderPhase({ status: 'in-progress', activePhase: 'transfer' })
    expect(screen.getByRole('button', { name: 'Hoàn thành tình huống mới (transfer)' })).toBeTruthy()
    for (const old of OLD) expect(screen.queryByRole('button', { name: old })).toBeNull()
  })

  it('names the review button in plain words', () => {
    renderPhase({ status: 'completed', nextReviewAt: '2026-01-01T00:00:00.000Z' })
    expect(screen.getByRole('button', { name: 'Lưu lượt ôn lại (review)' })).toBeTruthy()
    for (const old of OLD) expect(screen.queryByRole('button', { name: old })).toBeNull()
  })

  it('titles the rating group "Tự chấm theo tiêu chí (self-rubric)"', async () => {
    const user = userEvent.setup({ delay: null })
    renderPhase({ status: 'in-progress', activePhase: 'retry' })
    await user.click(screen.getByRole('textbox'))
    await user.paste('a few words')
    await user.click(screen.getByRole('button', { name: /chốt bản nháp/i }))
    expect(screen.getByText('Tự chấm theo tiêu chí (self-rubric)')).toBeTruthy()
    expect(screen.queryByText('Self-rubric')).toBeNull()
  })
})
