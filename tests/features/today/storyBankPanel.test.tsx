import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/shared/hooks/useAppStore'
import { TodayPage } from '@/features/today/TodayPage'

const renderToday = () => render(<TodayPage onStartLesson={() => undefined} />)

async function fillSlot(user: ReturnType<typeof userEvent.setup>, slot: number, label: string, parts = ['S one', 'T one', 'A one', 'R one']) {
  const group = screen.getByRole('group', { name: `Câu chuyện ${slot}` })
  await user.clear(within(group).getByLabelText(/^Nhãn/))
  await user.type(within(group).getByLabelText(/^Nhãn/), label)
  await user.selectOptions(within(group).getByLabelText(/^Năng lực/), 'ownership')
  const areas = within(group).getAllByRole('textbox').filter((element) => element.tagName === 'TEXTAREA')
  expect(areas).toHaveLength(4)
  for (const [index, area] of areas.entries()) {
    await user.clear(area)
    await user.type(area, parts[index])
  }
  return group
}

describe('Story bank panel on Today', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('starts at STAR 0/2 and opens a panel with exactly two story slots', async () => {
    const user = userEvent.setup()
    renderToday()
    expect(screen.getByText(/STAR 0\/2/)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
    expect(screen.getAllByRole('group', { name: /^Câu chuyện \d$/ })).toHaveLength(2)
  })

  it('counts STAR 1/2 after one complete story and keeps the saved text when reopened', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
    const group = await fillSlot(user, 1, 'Outage story')
    await user.click(within(group).getByRole('button', { name: 'Lưu câu chuyện 1' }))
    expect(await screen.findByText(/STAR 1\/2/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' })) // close
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' })) // reopen
    const reopened = screen.getByRole('group', { name: 'Câu chuyện 1' })
    expect((within(reopened).getByLabelText(/^Nhãn/) as HTMLInputElement).value).toBe('Outage story')
    expect(within(reopened).getAllByRole('textbox').some((el) => (el as HTMLTextAreaElement).value === 'A one')).toBe(true)
  })

  it('counts STAR 2/2 after two stories', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
    const first = await fillSlot(user, 1, 'First')
    await user.click(within(first).getByRole('button', { name: 'Lưu câu chuyện 1' }))
    const second = await fillSlot(user, 2, 'Second', ['S two', 'T two', 'A two', 'R two'])
    await user.click(within(second).getByRole('button', { name: 'Lưu câu chuyện 2' }))
    expect(await screen.findByText(/STAR 2\/2/)).toBeTruthy()
    expect(useAppStore.getState().storyBank).toHaveLength(2)
  })

  it('shows a Vietnamese error for an empty label and saves nothing', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
    const group = screen.getByRole('group', { name: 'Câu chuyện 1' })
    await user.click(within(group).getByRole('button', { name: 'Lưu câu chuyện 1' }))
    expect((await screen.findByRole('status')).textContent).toMatch(/nhãn/i)
    expect(useAppStore.getState().storyBank).toHaveLength(0)
    expect(screen.getByText(/STAR 0\/2/)).toBeTruthy()
  })

  it('states where the text is kept', async () => {
    const user = userEvent.setup()
    renderToday()
    await user.click(screen.getByRole('button', { name: 'Soạn câu chuyện STAR' }))
    expect(screen.getByText('Nội dung STAR chỉ nằm trong trình duyệt này và không có trong backup; nhãn câu chuyện thì có trong backup.')).toBeTruthy()
  })
})
