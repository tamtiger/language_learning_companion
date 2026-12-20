import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { ProgressPage } from '@/features/progress/ProgressPage'

describe('Progress "Tuần này" block', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows 0 minutes of the default goal and STAR 0/2 when empty', () => {
    render(<ProgressPage />)
    const block = screen.getByRole('region', { name: 'Tuần này' })
    expect(within(block).getByText('0/240 phút')).toBeTruthy()
    expect(within(block).getByText('STAR 0/2')).toBeTruthy()
  })

  it('shows minutes and STAR from the same source as Today', () => {
    useAppStore.getState().addStudyMinutes(95, new Date())
    useAppStore.getState().saveStarStory({ label: 'L', competency: 'ownership', situation: 'S', task: 'T', action: 'A', result: 'R' })
    render(<ProgressPage />)
    const block = screen.getByRole('region', { name: 'Tuần này' })
    expect(within(block).getByText('95/240 phút')).toBeTruthy()
    expect(within(block).getByText('STAR 1/2')).toBeTruthy()
  })
})
