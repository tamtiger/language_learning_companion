import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { StoryBankPanel } from '@/features/today/StoryBankPanel'
import { STAR_STORY_TEXT_KEY, loadStarStoryTexts } from '@/infrastructure/storage/starStoryText'
import { handleStorageEvent, useAppStore } from '@/shared/hooks/useAppStore'

const MAIN_KEY = 'language-learning-companion-storage-v6'
const parts = (tag: string) => ({ situation: `S ${tag}`, task: `T ${tag}`, action: `A ${tag}`, result: `R ${tag}` })
const entry = (id: string, label: string) => ({ id, label, competencyIds: ['ownership'], createdAt: '2026-12-20T00:00:00.000Z', lastPracticedAt: null })

/** Another tab saves: it writes the STAR key first, then the main key; this tab gets both events in that order. */
async function otherTabStores(stories: Array<{ id: string; label: string }>) {
  const envelope = JSON.parse(window.localStorage.getItem(MAIN_KEY) as string)
  envelope.state.storyBank = stories.map((story) => entry(story.id, story.label))
  if (stories.length === 0) window.localStorage.removeItem(STAR_STORY_TEXT_KEY)
  else window.localStorage.setItem(STAR_STORY_TEXT_KEY, JSON.stringify(Object.fromEntries(stories.map((story) => [story.id, parts(story.label)]))))
  window.localStorage.setItem(MAIN_KEY, JSON.stringify(envelope))
  await act(async () => {
    await handleStorageEvent(new StorageEvent('storage', { key: STAR_STORY_TEXT_KEY }))
    await handleStorageEvent(new StorageEvent('storage', { key: MAIN_KEY }))
  })
}

const slot = (n: number) => within(screen.getByRole('group', { name: `Câu chuyện ${n}` }))
const label = (n: number) => slot(n).getByLabelText(/^Nhãn/) as HTMLInputElement
const areas = (n: number) => slot(n).getAllByRole('textbox').filter((element) => element.tagName === 'TEXTAREA') as HTMLTextAreaElement[]

async function fill(user: ReturnType<typeof userEvent.setup>, n: number, name: string) {
  await user.type(label(n), name)
  await user.selectOptions(slot(n).getByLabelText(/^Năng lực/), 'ownership')
  for (const [index, area] of areas(n).entries()) await user.type(area, Object.values(parts(name))[index])
}
const saveSlot = (user: ReturnType<typeof userEvent.setup>, n: number) => user.click(slot(n).getByRole('button', { name: `Lưu câu chuyện ${n}` }))

describe('an open STAR panel and another tab', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('shows the text another tab saved without reloading', async () => {
    render(<StoryBankPanel onClose={() => undefined} />)
    await otherTabStores([{ id: 'a', label: 'from A' }])
    expect(label(1).value).toBe('from A')
    expect(areas(1)[0].value).toBe('S from A')
  })

  it('keeps an edited draft when another tab changes the same story', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await otherTabStores([{ id: 'a', label: 'from A' }])
    await user.type(label(1), ' edited here')
    await otherTabStores([{ id: 'a', label: 'from A again' }])
    expect(label(1).value).toBe('from A edited here')
    expect(areas(1)[0].value).toBe('S from A')
  })

  it('empties clean slots after another tab reset, so saving does not restore the deleted text', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await fill(user, 1, 'old')
    await saveSlot(user, 1)
    await otherTabStores([])
    expect(label(1).value).toBe('')
    expect(areas(1)[0].value).toBe('')
    await fill(user, 1, 'new')
    await saveSlot(user, 1)
    expect(Object.values(loadStarStoryTexts())).toEqual([parts('new')])
  })

  it('saving an unsaved new draft does not overwrite the story another tab put in that slot', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await fill(user, 1, 'mine')
    await otherTabStores([{ id: 'a', label: 'from A' }])
    expect(label(1).value).toBe('mine')
    await saveSlot(user, 1)
    expect(loadStarStoryTexts().a).toEqual(parts('from A'))
    expect(Object.values(loadStarStoryTexts())).toContainEqual(parts('mine'))
    expect(label(1).value).toBe('from A')
    expect(label(2).value).toBe('mine')
    expect(screen.getByRole('status').textContent).toContain('Đã lưu câu chuyện 2')
  })

  it('keeps the draft and saves nothing when other tabs filled both slots', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await fill(user, 1, 'mine')
    await otherTabStores([{ id: 'a', label: 'from A' }, { id: 'b', label: 'from B' }])
    await saveSlot(user, 1)
    expect(label(1).value).toBe('mine')
    expect(useAppStore.getState().storyBank).toHaveLength(2)
    expect(loadStarStoryTexts()).toEqual({ a: parts('from A'), b: parts('from B') })
    expect(screen.getByRole('status').textContent).toContain('chưa được lưu')
  })

  it('does not recreate a story deleted in another tab, and keeps the draft on screen', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await fill(user, 1, 'old')
    await saveSlot(user, 1)
    await user.type(label(1), ' edited')
    await otherTabStores([])
    await saveSlot(user, 1)

    expect(useAppStore.getState().storyBank).toHaveLength(0)
    expect(loadStarStoryTexts()).toEqual({})
    expect(label(1).value).toBe('old edited')
    expect(areas(1)[0].value).toBe('S old')
    expect(screen.getByRole('status').textContent).toContain('đã bị xóa')

    for (const field of [label(1), ...areas(1)]) await user.clear(field)
    await user.selectOptions(slot(1).getByLabelText(/^Năng lực/), '')
    await fill(user, 1, 'new')
    await saveSlot(user, 1)
    expect(Object.values(loadStarStoryTexts())).toEqual([parts('new')])
  })

  it('shows the story now in the slot once the draft of a deleted story is emptied', async () => {
    const user = userEvent.setup()
    render(<StoryBankPanel onClose={() => undefined} />)
    await otherTabStores([{ id: 'a', label: 'from A' }, { id: 'b', label: 'from B' }])
    await user.type(label(1), ' edited')
    await otherTabStores([{ id: 'b', label: 'from B' }])
    await saveSlot(user, 1)
    expect(label(1).value).toBe('from A edited')

    for (const field of [label(1), ...areas(1)]) await user.clear(field)
    await user.selectOptions(slot(1).getByLabelText(/^Năng lực/), '')

    expect(label(1).value).toBe('from B')
    expect(areas(1)[0].value).toBe('S from B')
  })
})

