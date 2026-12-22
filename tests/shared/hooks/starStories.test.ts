import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STAR_STORY_TEXT_KEY, loadStarStoryTexts } from '@/infrastructure/storage/starStoryText'
import { createCapabilityBackup, useAppStore } from '@/shared/hooks/useAppStore'

const input = (overrides: Record<string, unknown> = {}) => ({
  label: 'Outage at Cedarpoint',
  competency: 'ownership',
  situation: 'The nightly job failed.',
  task: 'I had to restore reports.',
  action: 'I rebuilt the index.',
  result: 'Reports returned in an hour.',
  ...overrides
})
const save = (overrides: Record<string, unknown> = {}) => useAppStore.getState().saveStarStory(input(overrides) as never)
const rawKey = () => window.localStorage.getItem(STAR_STORY_TEXT_KEY)

describe('saving STAR stories', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('creates one metadata entry and writes the four parts to the separate key', () => {
    const result = save()
    expect(result.ok).toBe(true)
    const { storyBank } = useAppStore.getState()
    expect(storyBank).toHaveLength(1)
    expect(storyBank[0]).toMatchObject({ label: 'Outage at Cedarpoint', competencyIds: ['ownership'] })
    expect(JSON.stringify(storyBank)).not.toContain('nightly job')
    const id = result.ok ? result.id : ''
    expect(loadStarStoryTexts()[id]).toEqual({
      situation: 'The nightly job failed.',
      task: 'I had to restore reports.',
      action: 'I rebuilt the index.',
      result: 'Reports returned in an hour.'
    })
  })

  it.each([
    ['an empty label', { label: '' }],
    ['a label longer than 60 characters', { label: 'x'.repeat(61) }],
    ['a missing competency', { competency: '' }],
    ['an unknown competency', { competency: 'nope' }],
    ['an empty part', { action: '   ' }],
    ['a part longer than 600 characters', { result: 'x'.repeat(601) }]
  ])('rejects %s with a Vietnamese reason and changes nothing', (_name, overrides) => {
    const before = rawKey()
    const result = save(overrides)
    expect(result.ok).toBe(false)
    expect(result.ok ? '' : result.reason).toMatch(/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]|không|tối đa|chọn/i)
    expect(useAppStore.getState().storyBank).toHaveLength(0)
    expect(rawKey()).toBe(before)
  })

  it('accepts boundary lengths of 60 and 600 characters', () => {
    expect(save({ label: 'x'.repeat(60), situation: 'y'.repeat(600) }).ok).toBe(true)
  })

  it('updates the same id instead of adding an entry', () => {
    const first = save()
    const id = first.ok ? first.id : ''
    const second = useAppStore.getState().saveStarStory(input({ id, label: 'Renamed', action: 'New action.' }) as never)
    expect(second.ok).toBe(true)
    expect(useAppStore.getState().storyBank).toHaveLength(1)
    expect(useAppStore.getState().storyBank[0].label).toBe('Renamed')
    expect(loadStarStoryTexts()[id].action).toBe('New action.')
  })

  it('removeStory deletes the entry and its text', () => {
    const first = save()
    const id = first.ok ? first.id : ''
    useAppStore.getState().removeStory(id)
    expect(useAppStore.getState().storyBank).toHaveLength(0)
    expect(loadStarStoryTexts()[id]).toBeUndefined()
  })

  it('resetProgress clears the text key', () => {
    save()
    useAppStore.getState().resetProgress()
    expect(rawKey()).toBeNull()
    expect(useAppStore.getState().starTexts).toEqual({})
  })

  it('restoreEnvelope keeps the text of every id, including ones missing from the imported story bank', () => {
    const keep = save({ label: 'Keep' })
    const drop = save({ label: 'Drop' })
    const keepId = keep.ok ? keep.id : ''
    const dropId = drop.ok ? drop.id : ''
    const backup = createCapabilityBackup(useAppStore.getState())
    const { exportedAt: _exportedAt, ...envelope } = backup
    useAppStore.getState().restoreEnvelope({ ...envelope, storyBank: backup.storyBank.filter((story) => story.id === keepId) })
    expect(loadStarStoryTexts()[keepId]).toBeDefined()
    expect(loadStarStoryTexts()[dropId]).toBeDefined()
    expect(useAppStore.getState().starTexts[dropId]).toBeDefined()
    expect(useAppStore.getState().storyBank.map((story) => story.id)).toEqual([keepId])
  })

  it('removeStory keeps state and stored text when the browser refuses the write', () => {
    const saved = save()
    const id = saved.ok ? saved.id : ''
    const before = rawKey()
    const real = window.localStorage
    const refusing = {
      getItem: (key: string) => real.getItem(key),
      setItem: () => { throw new DOMException('full', 'QuotaExceededError') },
      removeItem: () => { throw new DOMException('full', 'QuotaExceededError') }
    }
    const getter = vi.spyOn(window, 'localStorage', 'get').mockReturnValue(refusing as unknown as Storage)
    try {
      const result = useAppStore.getState().removeStory(id)
      expect(result.ok).toBe(false)
      expect(result.ok ? '' : result.reason).toContain('STAR')
    } finally {
      getter.mockRestore()
    }
    expect(window.localStorage).toBe(real)
    expect(useAppStore.getState().storyBank.map((story) => story.id)).toEqual([id])
    expect(useAppStore.getState().starTexts[id]).toBeDefined()
    expect(rawKey()).toBe(before)
  })

  it('removeStory deletes the entry and its text when the write succeeds', () => {
    const saved = save()
    const id = saved.ok ? saved.id : ''
    expect(useAppStore.getState().removeStory(id).ok).toBe(true)
    expect(useAppStore.getState().storyBank).toHaveLength(0)
    expect(loadStarStoryTexts()[id]).toBeUndefined()
  })

  it('keeps the text out of the persisted state and the backup', () => {
    save({ situation: 'SENTINEL-S' })
    expect(JSON.stringify(createCapabilityBackup(useAppStore.getState()))).not.toContain('SENTINEL-S')
    expect(window.localStorage.getItem('language-learning-companion-storage-v6') ?? '').not.toContain('SENTINEL-S')
  })
})
