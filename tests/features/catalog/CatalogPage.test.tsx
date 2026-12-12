import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildCatalog } from '@/content/catalog'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { validWrittenMission } from '../../helpers/lessonFixtures'
import { CatalogPage } from '@/features/catalog/CatalogPage'

describe('CatalogPage learning feature discovery', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('labels every spoken learning loop with learner-facing features', () => {
    render(<CatalogPage onStartLesson={() => undefined} />)

    const learningLoopCount = useAppStore.getState().lessons.filter((lesson) =>
      lesson.performanceTask?.mode === 'spoken' && lesson.performanceTask.learningLoop
    ).length
    expect(screen.getAllByText('Sentence chunks')).toHaveLength(learningLoopCount)
    expect(screen.getAllByText('Luyện phát âm')).toHaveLength(learningLoopCount)
    expect(screen.queryByText(/P0 pilot/i)).toBeNull()

    const spokenLesson = screen.getByRole('button', { name: /Disagree and recap/i })
    expect(within(spokenLesson).getByText('Sentence chunks')).toBeTruthy()
    expect(within(spokenLesson).getByText('Luyện phát âm')).toBeTruthy()

    const writtenLesson = screen.getByText(/^turn technical documentation into actions/i, { selector: 'span' }).closest('button') as HTMLElement
    expect(within(writtenLesson).queryByText('Sentence chunks')).toBeNull()
    expect(within(writtenLesson).queryByText('Luyện phát âm')).toBeNull()
  })

  it('lists lessons by CEFR level ascending when no level filter is set', () => {
    const lessons = useAppStore.getState().lessons
    // đặt bài trình độ cao lên đầu store để chứng minh Catalog tự sắp xếp, không phụ thuộc thứ tự nạp
    useAppStore.setState({ lessons: [...lessons].sort((a, b) => b.cefrLevel.localeCompare(a.cefrLevel)) })
    render(<CatalogPage onStartLesson={() => undefined} />)

    const rank: Record<string, number> = { A2: 0, B1: 1, B2: 2, C1: 3 }
    const byTitle = new Map(lessons.map((lesson) => [lesson.title, lesson.cefrLevel]))
    const ranks = screen.getAllByRole('button')
      .map((button) => byTitle.get(button.querySelector('span.text-lg')?.textContent ?? ''))
      .filter((level): level is NonNullable<typeof level> => Boolean(level))
      .map((level) => rank[level])
    expect(ranks.length).toBeGreaterThan(1)
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })

  it('explains an empty filter combination and clears both filters', async () => {
    const user = userEvent.setup()
    render(<CatalogPage onStartLesson={() => undefined} />)

    await user.selectOptions(screen.getByLabelText('Capability'), 'international-interview')
    await user.selectOptions(screen.getByLabelText('CEFR'), 'C1')
    expect(screen.getByRole('status').textContent).toMatch(/không có bài học phù hợp/i)

    await user.click(screen.getByRole('button', { name: /xóa bộ lọc/i }))
    expect((screen.getByLabelText('Capability') as HTMLSelectElement).value).toBe('all')
    expect((screen.getByLabelText('CEFR') as HTMLSelectElement).value).toBe('all')
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('button', { name: /write an evidence-safe incident update/i })).toBeTruthy()
  })

  it('lists A2 as a level and filters to the A2 lessons', async () => {
    const user = userEvent.setup()
    const raw = structuredClone(validWrittenMission) as Record<string, any>
    raw.lessonId = 'a2-entry-update'
    raw.title = 'A2 entry: say what is wrong'
    raw.cefrLevel = 'A2'
    raw.performanceTask.rubric = [
      { id: 'task', label: 'Task', description: 'Does what was asked.', dimension: 'task', anchors: { met: 'Says the problem.', notMet: 'No problem named.' } },
      { id: 'accuracy', label: 'Accuracy', description: 'Basic grammar.', dimension: 'accuracy', anchors: { met: 'Mostly correct.', notMet: 'Errors hide meaning.' } },
      { id: 'range', label: 'Range', description: 'Varied words.', dimension: 'range', anchors: { met: 'Uses chunks.', notMet: 'Repeats words.' } }
    ]
    const a2 = buildCatalog([['a2.json', raw]]).lessons[0]
    useAppStore.setState({ lessons: [...useAppStore.getState().lessons, a2] })
    render(<CatalogPage onStartLesson={() => undefined} />)

    expect(within(screen.getByLabelText(/^cefr/i)).getByRole('option', { name: 'A2' })).toBeTruthy()
    await user.selectOptions(screen.getByLabelText(/^cefr/i), 'A2')

    expect(screen.getByRole('button', { name: /A2 entry: say what is wrong/i })).toBeTruthy()
    expect(screen.queryByText(/^turn technical documentation into actions/i, { selector: 'span' })).toBeNull()
  })
  describe('A2 pathway', () => {
    it('marks A2 cards as an entry and names the lesson that comes next', () => {
      render(<CatalogPage onStartLesson={() => undefined} />)
      const entry = screen.getByRole('button', { name: /ask a teammate for help/i })
      expect(within(entry).getByText('Lối vào A2')).toBeTruthy()
      expect(within(entry).getByText(/^Tiếp theo: /)).toBeTruthy()

      const advanced = screen.getByRole('button', { name: /write an evidence-safe incident update/i })
      expect(within(advanced).queryByText('Lối vào A2')).toBeNull()
      expect(within(advanced).queryByText(/^Tiếp theo: /)).toBeNull()
    })

    it('offers to start with A2 only before any progress and filters to A2', async () => {
      const user = userEvent.setup()
      render(<CatalogPage onStartLesson={() => undefined} />)

      await user.click(screen.getByRole('button', { name: /bắt đầu với a2/i }))
      expect((screen.getByLabelText('CEFR') as HTMLSelectElement).value).toBe('A2')
      expect(screen.queryByRole('button', { name: /write an evidence-safe incident update/i })).toBeNull()
    })

    it('hides the A2 start button once the learner has progress', () => {
      const first = useAppStore.getState().lessons[0]
      useAppStore.setState({ lessonProgress: { [first.lessonId]: { ...createEmptyLessonProgress(), status: 'in-progress' } } })
      render(<CatalogPage onStartLesson={() => undefined} />)
      expect(screen.queryByRole('button', { name: /bắt đầu với a2/i })).toBeNull()
    })
  })

  it('filters Core 80/20 A2-C1 lessons alongside Software Engineer track without locking', async () => {
    const user = userEvent.setup()
    useAppStore.getState().recordTestOut('A2')
    render(<CatalogPage onStartLesson={() => undefined} />)

    expect(screen.getByText(/đã vượt cấp: a2/i)).toBeTruthy()
    await user.selectOptions(screen.getByLabelText('Lộ trình'), 'core-80-20')
    await user.selectOptions(screen.getByLabelText('CEFR'), 'A2')

    expect(screen.getByRole('button', { name: /80\/20 A2: Giới thiệu bản thân/i })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /write an evidence-safe incident update/i })).toBeNull()
  })
})
