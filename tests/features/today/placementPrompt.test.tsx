import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createEmptyLessonProgress } from '@/domain/progress/progress'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const renderToday = () => render(<TodayPage onStartLesson={() => undefined} />)
const heading = () => screen.queryByRole('heading', { name: /Làm Định vị 2 phút/ })
const button = () => screen.queryByRole('button', { name: 'Làm định vị 2 phút' })
const keysBefore = () => Object.keys(window.localStorage).sort()

describe('first-time placement prompt', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows the block and the button for a brand new learner', () => {
    renderToday()
    expect(heading()).toBeTruthy()
    expect(button()).toBeTruthy()
  })

  it('opens the placement dialog from the button', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(button() as HTMLElement)
    expect(screen.getByRole('heading', { name: 'Định vị trình độ & Kiểm tra vượt cấp' })).toBeTruthy()
  })

  it.each([
    ['a chosen level', () => useAppStore.getState().setCefrLevel('B1')],
    ['a tested-out level', () => useAppStore.getState().recordTestOut('A2')],
    ['one practised lesson', () => useAppStore.setState({
      lessonProgress: { 'some-lesson': { ...createEmptyLessonProgress(), attemptCount: 1 } }
    })]
  ])('is hidden once the learner has %s', (_name, change) => {
    change()
    renderToday()
    expect(heading()).toBeNull()
    expect(button()).toBeNull()
  })

  it('hides for this session with "Để sau" and writes nothing to localStorage', async () => {
    const user = userEvent.setup()
    const before = keysBefore()
    const snapshot = JSON.stringify(before.map((key) => [key, window.localStorage.getItem(key)]))
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Để sau' }))
    expect(heading()).toBeNull()
    expect(keysBefore()).toEqual(before)
    expect(JSON.stringify(before.map((key) => [key, window.localStorage.getItem(key)]))).toBe(snapshot)
  })
})
