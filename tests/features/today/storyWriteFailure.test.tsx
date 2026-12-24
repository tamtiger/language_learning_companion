import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { StoryBankPanel } from '@/features/today/StoryBankPanel'
import { useAppStore, withPersistenceQuarantine } from '@/shared/hooks/useAppStore'

const MAIN_KEY = 'language-learning-companion-storage-v6'
const original = useAppStore.persist.getOptions().storage
/** Only the progress write fails; the STAR text key still works. */
const failing = withPersistenceQuarantine({
  getItem: () => null,
  setItem: () => { throw new DOMException('full', 'QuotaExceededError') },
  removeItem: () => undefined
})

async function fillAndSave(user: ReturnType<typeof userEvent.setup>) {
  const slot = within(screen.getByRole('group', { name: 'Câu chuyện 1' }))
  await user.type(slot.getByLabelText(/^Nhãn/), 'Outage')
  await user.selectOptions(slot.getByLabelText(/^Năng lực/), 'ownership')
  for (const area of slot.getAllByRole('textbox').filter((element) => element.tagName === 'TEXTAREA')) await user.type(area, 'part')
  await user.click(slot.getByRole('button', { name: 'Lưu câu chuyện 1' }))
}

describe('saving a story when the progress cannot be written', () => {
  beforeEach(() => useAppStore.getState().resetProgress())
  afterEach(() => {
    useAppStore.persist.setOptions({ storage: original })
    useAppStore.getState().resetProgress()
  })

  it('does not report it as saved, and saving again later keeps one story', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    useAppStore.persist.setOptions({ storage: failing })
    await fillAndSave(user)

    expect(screen.getByRole('status').textContent).not.toContain('Đã lưu')
    expect(screen.getByRole('status').textContent).toContain('chưa được lưu')

    useAppStore.persist.setOptions({ storage: original })
    await user.click(screen.getByRole('button', { name: 'Lưu câu chuyện 1' }))
    expect(screen.getByRole('status').textContent).toContain('Đã lưu câu chuyện 1')
    expect(useAppStore.getState().storyBank).toHaveLength(1)
  })

  it('does not report it as saved while the stored data is quarantined', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(MAIN_KEY, 'not json')
    await act(async () => { await useAppStore.persist.rehydrate() })
    expect(useAppStore.getState().persistence.status).toBe('quarantined')
    render(<StoryBankPanel onClose={() => undefined} />)
    await fillAndSave(user)

    expect(screen.getByRole('status').textContent).not.toContain('Đã lưu')
    expect(screen.getByRole('status').textContent).toContain('chưa được lưu')
    expect(window.localStorage.getItem(MAIN_KEY)).toBe('not json')
  })
})
