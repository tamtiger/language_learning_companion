import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Settings } from '@/features/settings/Settings'
import { LAST_EXPORT_KEY, setLastExportedAt } from '@/infrastructure/storage/storageHealth'
import { useAppStore } from '@/shared/hooks/useAppStore'

const PREVIOUS = '2026-12-01T08:00:00.000Z'
const readText = (blob: Blob) => new Promise<string>((resolve) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result as string)
  reader.readAsText(blob)
})

async function exportWithStored(key: string, raw: string) {
  window.localStorage.setItem(key, raw)
  await act(async () => { await useAppStore.persist.rehydrate() })
  expect(useAppStore.getState().persistence.status).toBe('quarantined')
  const createObjectURL = vi.fn((_blob: Blob) => 'blob:raw')
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
  const user = userEvent.setup()
  render(<Settings />)
  await user.click(screen.getByRole('button', { name: 'Tải backup metadata' }))
  expect(createObjectURL).toHaveBeenCalledTimes(1)
  return readText(createObjectURL.mock.calls[0][0])
}

describe('export while stored data is quarantined', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
    window.localStorage.clear()
    setLastExportedAt(PREVIOUS)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    useAppStore.getState().resetProgress()
  })

  it.each([
    ['unreadable text', 'language-learning-companion-storage-v6', '{"state": {broken  \n\tdữ liệu'],
    ['a future version', 'language-learning-companion-storage-v6', '{ "version": 99,\n  "state": {"theme":"light"} }  '],
    ['data under the legacy key', 'language-learning-companion-storage-v3', '{"version":99,"state":{}}']
  ])('downloads %s exactly as stored', async (_name, key, raw) => {
    expect(await exportWithStored(key, raw)).toBe(raw)
    expect(window.localStorage.getItem(key)).toBe(raw)
  })

  it('does not change the last export date', async () => {
    await exportWithStored('language-learning-companion-storage-v6', 'not json')
    expect(window.localStorage.getItem(LAST_EXPORT_KEY)).toBe(PREVIOUS)
    expect(screen.getByText(new RegExp(`Lần xuất cuối: ${new Date(PREVIOUS).toLocaleString('vi-VN')}`))).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('không nhập lại được')
  })
})
