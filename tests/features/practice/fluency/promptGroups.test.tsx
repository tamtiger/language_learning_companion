import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildFluencyPrompts } from '@/domain/learning/fluency'
import { FluencyDrillSession } from '@/features/practice/fluency/FluencyDrillSession'
import { useAppStore } from '@/shared/hooks/useAppStore'

const SPOKEN_GROUP = 'Bài nói có luyện cụm'
const OTHER_GROUP = 'Bài khác (luyện theo cụm ngôn ngữ)'

describe('Fluency topic select groups', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('splits the topics into two optgroups without losing or adding an option', () => {
    render(<FluencyDrillSession onBack={() => undefined} />)
    const select = screen.getByRole('combobox', { name: 'Chọn chủ đề luyện phản xạ' })
    const groups = Array.from(select.querySelectorAll('optgroup'))
    expect(groups.map((group) => group.label)).toEqual([SPOKEN_GROUP, OTHER_GROUP])
    const prompts = buildFluencyPrompts(useAppStore.getState().lessons)
    expect(select.querySelectorAll('option')).toHaveLength(prompts.length)

    const spokenTitles = new Set(
      useAppStore.getState().lessons
        .filter((lesson) => lesson.performanceTask?.mode === 'spoken' && Boolean(lesson.performanceTask.learningLoop))
        .map((lesson) => lesson.title)
    )
    for (const option of Array.from(groups[0].querySelectorAll('option'))) expect(spokenTitles.has(option.textContent ?? '')).toBe(true)
    for (const option of Array.from(groups[1].querySelectorAll('option'))) expect(spokenTitles.has(option.textContent ?? '')).toBe(false)
    expect(groups[0].querySelectorAll('option').length).toBeGreaterThan(0)
    expect(groups[1].querySelectorAll('option').length).toBeGreaterThan(0)
  })

  it('still changes the topic when an option of the second group is chosen', async () => {
    const user = userEvent.setup()
    render(<FluencyDrillSession onBack={() => undefined} />)
    const select = screen.getByRole('combobox', { name: 'Chọn chủ đề luyện phản xạ' }) as HTMLSelectElement
    const target = within(select.querySelector(`optgroup[label="${OTHER_GROUP}"]`) as HTMLElement).getAllByRole('option')[0] as HTMLOptionElement
    await user.selectOptions(select, target.value)
    expect(select.value).toBe(target.value)
  })
})
