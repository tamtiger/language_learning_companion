import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Settings } from '@/features/settings/Settings'
import { useAppStore, withPersistenceQuarantine } from '@/shared/hooks/useAppStore'

const original = useAppStore.persist.getOptions().storage
const failing = withPersistenceQuarantine({
  getItem: () => null,
  setItem: () => { throw new DOMException('full', 'QuotaExceededError') },
  removeItem: () => undefined
})
const backup = () => new File([JSON.stringify({
  storageVersion: 3,
  lessonProgress: {},
  settings: { theme: 'light' },
  exportedAt: '2026-08-19T00:00:00.000Z'
})], 'backup.json', { type: 'application/json' })

describe('import when the progress cannot be written', () => {
  beforeEach(() => useAppStore.getState().resetProgress())
  afterEach(() => {
    useAppStore.persist.setOptions({ storage: original })
    useAppStore.getState().resetProgress()
  })

  it('does not report the backup as imported', async () => {
    const user = userEvent.setup()
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), backup())
    const confirm = await screen.findByRole('button', { name: /xác nhận import/i })
    useAppStore.persist.setOptions({ storage: failing })
    await user.click(confirm)

    const message = screen.getByRole('status').textContent
    expect(message).not.toContain('Đã import')
    expect(message).toContain('chưa ghi được')
    expect(screen.getByRole('button', { name: /xác nhận import/i })).toBeTruthy()

    useAppStore.persist.setOptions({ storage: original })
    await user.click(screen.getByRole('button', { name: /xác nhận import/i }))
    expect(screen.getByRole('status').textContent).toContain('Đã import')
  })

  it('keeps the current progress when the learner cancels after a failed write', async () => {
    const user = userEvent.setup()
    useAppStore.setState({ savedCardIds: ['mine'], theme: 'dark' })
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), backup())
    const confirm = await screen.findByRole('button', { name: /xác nhận import/i })
    useAppStore.persist.setOptions({ storage: failing })
    await user.click(confirm)
    await user.click(screen.getByRole('button', { name: /^hủy$/i }))

    expect(useAppStore.getState().savedCardIds).toEqual(['mine'])
    expect(useAppStore.getState().theme).toBe('dark')
  })

  it('stays quarantined and does not report success when the replacement cannot be written', async () => {
    const user = userEvent.setup()
    useAppStore.setState({ persistence: { ...useAppStore.getState().persistence, status: 'quarantined' } })
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), backup())
    const confirm = await screen.findByRole('button', { name: /xác nhận import/i })
    useAppStore.persist.setOptions({ storage: failing })
    await user.click(confirm)

    expect(screen.getByRole('status').textContent).not.toContain('Đã import')
    expect(useAppStore.getState().persistence.status).toBe('quarantined')
  })
})
