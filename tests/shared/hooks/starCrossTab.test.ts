import { beforeEach, describe, expect, it } from 'vitest'
import { STAR_STORY_TEXT_KEY, loadStarStoryTexts } from '@/infrastructure/storage/starStoryText'
import { handleStorageEvent, useAppStore } from '@/shared/hooks/useAppStore'

const parts = (tag: string) => ({ situation: `S ${tag}`, task: `T ${tag}`, action: `A ${tag}`, result: `R ${tag}` })
const save = (tag: string, id?: string) => {
  const result = useAppStore.getState().saveStarStory({ id, label: tag, competency: 'ownership', ...parts(tag) })
  if (!result.ok) throw new Error(result.reason)
  return result.id
}
/** Writes the STAR key the way another tab would, without telling this tab. */
const otherTabWrites = (id: string, tag: string) => window.localStorage.setItem(
  STAR_STORY_TEXT_KEY,
  JSON.stringify({ ...loadStarStoryTexts(), [id]: parts(tag) })
)
const starEvent = () => handleStorageEvent(new StorageEvent('storage', { key: STAR_STORY_TEXT_KEY }))

describe('STAR text with two open tabs', () => {
  beforeEach(() => useAppStore.getState().resetProgress())

  it('saving in this tab keeps the text another tab saved', () => {
    otherTabWrites('other', 'other')
    const id = save('mine')
    expect(loadStarStoryTexts().other).toEqual(parts('other'))
    expect(loadStarStoryTexts()[id]).toEqual(parts('mine'))
  })

  it('removing in this tab keeps the text another tab saved', () => {
    const id = save('mine')
    otherTabWrites('other', 'other')
    expect(useAppStore.getState().removeStory(id).ok).toBe(true)
    expect(loadStarStoryTexts()).toEqual({ other: parts('other') })
  })

  it('saving after another tab reset does not restore the deleted text', () => {
    const old = save('old')
    window.localStorage.removeItem(STAR_STORY_TEXT_KEY)
    const id = save('new')
    expect(Object.keys(loadStarStoryTexts())).toEqual([id])
    expect(loadStarStoryTexts()[old]).toBeUndefined()
  })

  it('a storage event for the STAR key refreshes the text, including its removal', async () => {
    otherTabWrites('other', 'other')
    await starEvent()
    expect(useAppStore.getState().starTexts).toEqual({ other: parts('other') })
    window.localStorage.removeItem(STAR_STORY_TEXT_KEY)
    await starEvent()
    expect(useAppStore.getState().starTexts).toEqual({})
  })

  it('a STAR key event does not write the main key back', async () => {
    otherTabWrites('other', 'other')
    window.localStorage.setItem('language-learning-companion-storage-v6', 'from-other-tab')
    await starEvent()
    expect(window.localStorage.getItem('language-learning-companion-storage-v6')).toBe('from-other-tab')
  })
})
