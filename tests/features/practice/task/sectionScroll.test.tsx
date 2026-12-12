import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { InputPhase } from '@/features/practice/task/InputPhase'

function Harness() {
  const lesson = getBundledCatalog().lessons.find((item) => item.sections.length >= 2)!
  const [sectionIndex, setSectionIndex] = useState(0)
  const noop = vi.fn()
  const ctx = {
    lesson,
    task: { mode: 'written' },
    progress: undefined,
    setActivePhase: noop,
    setActiveProcessEvidence: noop,
    setInputProgress: noop,
    setSession: noop,
    inputPracticeReady: true,
    setInputPracticeReady: noop,
    setFocusMainAttemptWhenReady: noop,
    learningLoopSummary: null,
    setLearningLoopSummary: noop,
    processEvidence: null,
    setProcessEvidence: noop,
    preparationStartedAt: { current: 0 },
    mainAttemptButtonRef: { current: null },
    sectionCount: lesson.sections.length,
    sectionIndex,
    goToSection: setSectionIndex,
    requiredAutoCheckExerciseIds: [],
    autoCheckComplete: true
  }
  return <InputPhase ctx={ctx as never} />
}

describe('InputPhase chuyển phần', () => {
  const scrollIntoView = vi.fn()
  beforeEach(() => {
    scrollIntoView.mockClear()
    Element.prototype.scrollIntoView = scrollIntoView
  })
  afterEach(() => {
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView
  })

  it('không cuộn ở lần hiển thị đầu, cuộn thanh "Phần x/y" vào vùng nhìn thấy mỗi lần đổi phần', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByText(/^Phần 1\//)).toBeTruthy()
    expect(scrollIntoView).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Phần tiếp theo' }))
    expect(screen.getByText(/^Phần 2\//)).toBeTruthy()
    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    expect(scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ block: 'start' }))

    await user.click(screen.getByRole('button', { name: 'Phần trước' }))
    expect(scrollIntoView).toHaveBeenCalledTimes(2)
  })
})
