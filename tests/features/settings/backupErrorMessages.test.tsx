import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describeBackupError } from '@/features/settings/backupErrorMessages'
import { Settings } from '@/features/settings/Settings'
import { useAppStore } from '@/shared/hooks/useAppStore'

const ENGLISH = /Unexpected token|Unsupported storage version|Unrecognized key|Expected|Required|received/

describe('describeBackupError', () => {
  it.each([
    ['not valid JSON', 'Unexpected token \'o\', "not json" is not valid JSON', 'không phải JSON hợp lệ', []],
    ['an empty file', 'Unexpected end of JSON input', 'không phải JSON hợp lệ', []],
    ['an unsupported version', 'storageVersion: Unsupported storage version 2', 'phiên bản 2', []],
    ['an unknown key', ": Unrecognized key(s) in object: 'foo'", 'foo', []],
    ['two unknown keys', ": Unrecognized key(s) in object: 'foo', 'bar'", 'bar', ['foo']],
    ['a wrong type', 'weeklySummary.studyMinutes: Expected number, received string', 'weeklySummary.studyMinutes', []],
    ['a missing field', 'settings.theme: Required', 'settings.theme', []],
    ['an unknown key under a path', "settings: Unrecognized key(s) in object: 'x'", 'x', ['settings']]
  ])('translates %s', (_name, raw, expected, more) => {
    const text = describeBackupError(raw)
    expect(text).toContain(expected)
    for (const extra of more) expect(text).toContain(extra)
    expect(text).not.toMatch(ENGLISH)
  })

  it('falls back to a Vietnamese sentence for an unknown message without leaking English', () => {
    const text = describeBackupError('something strange happened: Invalid input')
    expect(text.length).toBeGreaterThan(10)
    expect(text).not.toMatch(/strange|Invalid input/)
  })

  it('shows at most three problems', () => {
    const raw = ['a: Required', 'b: Required', 'c: Required', 'd: Required'].join('\n')
    const text = describeBackupError(raw)
    expect(text).toContain('c')
    expect(text).not.toContain('d:')
    expect(text).toMatch(/và 1 lỗi khác/)
  })
})

const base = () => ({
  storageVersion: 7, lessonProgress: {}, settings: { theme: 'dark' }, storyBank: [], srsProgress: {}, savedCardIds: [],
  customDecks: [], dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] }, exportedAt: '2026-12-20T00:00:00.000Z'
})

describe('Settings import errors', () => {
  beforeEach(() => {
    useAppStore.getState().resetProgress()
    useAppStore.getState().markLessonComplete('keep-me', true)
  })

  async function pick(content: string) {
    const user = userEvent.setup()
    render(<Settings />)
    await user.upload(screen.getByLabelText(/chọn file import/i), new File([content], 'backup.json', { type: 'application/json' }))
    await waitFor(() => expect(screen.getByRole('status').textContent).not.toMatch(/^Đang đọc/))
    const status = screen.getByRole('status')
    expect(useAppStore.getState().lessonProgress['keep-me']).toBeTruthy()
    expect(screen.queryByRole('button', { name: /xác nhận import/i })).toBeNull()
    return status.textContent ?? ''
  }

  it('says a non-JSON file is not valid JSON', async () => {
    const text = await pick('not json')
    expect(text).toContain('không phải JSON hợp lệ')
    expect(text).not.toContain('Unexpected token')
  })

  it('names the unsupported version', async () => {
    const text = await pick(JSON.stringify({ ...base(), storageVersion: 2 }))
    expect(text).toContain('2')
    expect(text).not.toContain('Unsupported storage version')
  })

  it('names an unknown key', async () => {
    const text = await pick(JSON.stringify({ ...base(), foo: 1 }))
    expect(text).toContain('foo')
    expect(text).not.toMatch(ENGLISH)
  })

  it('names the path of a wrongly typed weeklySummary field', async () => {
    const text = await pick(JSON.stringify({ ...base(), weeklySummary: { weekStart: '2026-12-14', studyMinutes: 'x', starStories: 1 } }))
    expect(text).toContain('weeklySummary.studyMinutes')
    expect(text).not.toMatch(ENGLISH)
  })
})
