import { describe, expect, it } from 'vitest'
import { getBundledCatalog } from '@/content/catalog'
import { lookupPhraseContextual, validateLookupQuery } from '@/domain/learning/phraseLookup'

describe('phrase_lookup contextual 1-4 word domain', () => {
  const lessons = getBundledCatalog().lessons

  it('accepts 1 to 4 words and rejects empty or >4-word queries', () => {
    expect(validateLookupQuery('trade-off')).toEqual({ ok: true, words: ['trade-off'], normalized: 'trade-off' })
    expect(validateLookupQuery('follow up with team')).toEqual({
      ok: true,
      words: ['follow', 'up', 'with', 'team'],
      normalized: 'follow up with team'
    })
    expect(validateLookupQuery('   ').ok).toBe(false)
    expect(validateLookupQuery('one two three four five')).toMatchObject({
      ok: false
    })
  })

  it('returns differentiated Speaking vs Writing guidance, Vietnamese pitfalls, and examples', () => {
    const result = lookupPhraseContextual('trade-off', lessons)
    expect(result.ok).toBe(true)
    if (!result.ok) throw new Error('Expected match')
    expect(result.entry.phrase).toBe('trade-off')
    expect(result.entry.speakingUsage).not.toEqual(result.entry.writingUsage)
    expect(result.entry.vietnamesePitfall.length).toBeGreaterThan(10)
    expect(result.entry.sampleSentence.toLowerCase()).toContain('trade-off')
  })

  it('falls back cleanly to lesson entries or contextual guidance for unseen 1-4 word phrases', () => {
    const result = lookupPhraseContextual('latency spike', lessons)
    expect(result.ok).toBe(true)
    if (!result.ok) throw new Error('Expected contextual fallback')
    expect(result.entry.speakingUsage.length).toBeGreaterThan(10)
    expect(result.entry.writingUsage.length).toBeGreaterThan(10)
    expect(result.entry.vietnamesePitfall.length).toBeGreaterThan(10)
  })
})
