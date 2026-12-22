import { beforeEach, describe, expect, it } from 'vitest'
import {
  STAR_STORY_TEXT_KEY,
  loadStarStoryTexts,
  saveStarStoryTexts,
  type StarStoryTexts
} from '@/infrastructure/storage/starStoryText'

const parts = { situation: 'S text', task: 'T text', action: 'A text', result: 'R text' }
const put = (value: unknown) => window.localStorage.setItem(STAR_STORY_TEXT_KEY, typeof value === 'string' ? value : JSON.stringify(value))

describe('star story text storage', () => {
  beforeEach(() => window.localStorage.removeItem(STAR_STORY_TEXT_KEY))

  it('uses its own key', () => {
    expect(STAR_STORY_TEXT_KEY).toBe('language-companion-star-story-text-v1')
  })

  it('returns {} for an empty key', () => {
    expect(loadStarStoryTexts()).toEqual({})
  })

  it.each([
    ['invalid JSON', 'not json'],
    ['a part longer than 600 characters', { s1: { ...parts, action: 'x'.repeat(601) } }],
    ['a missing result part', { s1: { situation: 'a', task: 'b', action: 'c' } }],
    ['an array', []],
    ['an empty part', { s1: { ...parts, task: '   ' } }]
  ])('returns {} without throwing for %s', (_name, value) => {
    put(value)
    expect(loadStarStoryTexts()).toEqual({})
  })

  it('keeps the valid entries when one entry is invalid', () => {
    put({ good: parts, bad: { ...parts, action: 'x'.repeat(601) }, worse: { situation: 'only' }, fine: { ...parts, task: 'other' } })
    expect(loadStarStoryTexts()).toEqual({ good: parts, fine: { ...parts, task: 'other' } })
  })

  it('accepts a part of exactly 600 characters', () => {
    const texts = { s1: { ...parts, result: 'x'.repeat(600) } }
    put(texts)
    expect(loadStarStoryTexts()).toEqual(texts)
  })

  it('round-trips a valid map', () => {
    const texts: StarStoryTexts = { s1: parts, s2: { ...parts, situation: 'other' } }
    saveStarStoryTexts(texts)
    expect(loadStarStoryTexts()).toEqual(texts)
  })

  it('removes the key when saving an empty map', () => {
    saveStarStoryTexts({ s1: parts })
    saveStarStoryTexts({})
    expect(window.localStorage.getItem(STAR_STORY_TEXT_KEY)).toBeNull()
  })
})
