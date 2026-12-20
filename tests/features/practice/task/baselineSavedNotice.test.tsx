import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { CapabilityTask } from '@/features/practice/task/CapabilityTask'
import { useAppStore } from '@/shared/hooks/useAppStore'

function mission() {
  const lesson = getBundledCatalog().lessons.find((item) => item.lessonId === 'workplace-issue-update-b1')
  if (!lesson?.performanceTask) throw new Error('Mission fixture missing')
  return { lesson, task: lesson.performanceTask }
}

const notice = () => screen.queryAllByRole('status').find((el) => /đã lưu lượt đầu/i.test(el.textContent ?? ''))

describe('thông báo sau khi lưu baseline', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('hiện thông báo trạng thái ngay sau khi lưu baseline, không chứa nội dung đã viết', async () => {
    const user = userEvent.setup()
    const { lesson, task } = mission()
    render(<CapabilityTask lesson={lesson} task={task} />)
    expect(notice()).toBeUndefined()

    await user.type(screen.getByRole('textbox'), 'My private baseline sentence.')
    await user.click(screen.getByRole('button', { name: /lưu lượt đầu \(baseline\)/i }))

    const el = notice()
    expect(el).toBeDefined()
    expect(el?.textContent).toMatch(/học có hướng dẫn/i)
    expect(el?.textContent).not.toContain('private baseline')
  })

  it('không hiện lại khi mở lại bài đã có baseline', async () => {
    const user = userEvent.setup()
    const { lesson, task } = mission()
    const first = render(<CapabilityTask lesson={lesson} task={task} />)
    await user.type(screen.getByRole('textbox'), 'Baseline output.')
    await user.click(screen.getByRole('button', { name: /lưu lượt đầu \(baseline\)/i }))
    expect(notice()).toBeDefined()
    first.unmount()

    render(<CapabilityTask lesson={lesson} task={task} />)
    expect(notice()).toBeUndefined()
  })
})
