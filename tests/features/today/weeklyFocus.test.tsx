import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { loadLearnerPreferences } from '@/infrastructure/storage/learnerPreferences'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const STAR_TITLE = 'Pick a story from your story bank (B2)'
const renderToday = () => render(<TodayPage onStartLesson={() => undefined} />)
const missionHeading = () => screen.queryByRole('heading', { level: 3, name: STAR_TITLE })

describe('Today weekly focus', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('does not show the story bank lesson as today\'s mission by default', () => {
    renderToday()
    expect(missionHeading()).toBeNull()
    expect(screen.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('shows it as the mission once "Chuẩn bị 2 câu STAR" is pressed, and keeps the choice after a re-render', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' }))
    expect(screen.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' }).getAttribute('aria-pressed')).toBe('true')
    expect(missionHeading()).not.toBeNull()
    expect(loadLearnerPreferences().weeklyFocus).toBe('star-interview')

    cleanup()
    renderToday()
    expect(screen.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' }).getAttribute('aria-pressed')).toBe('true')
    expect(missionHeading()).not.toBeNull()
  })

  it('goes back to the normal queue when pressed again', async () => {
    const user = userEvent.setup()
    renderToday()
    const button = screen.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' })
    await user.click(button)
    await user.click(button)
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(missionHeading()).toBeNull()
  })
})
