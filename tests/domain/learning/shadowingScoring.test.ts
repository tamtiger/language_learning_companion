import { describe, expect, it } from 'vitest'
import { compareShadowingTranscript } from '@/domain/learning/shadowingScoring'

describe('compareShadowingTranscript', () => {
  it('returns 100% accuracy and all matched tokens when spoken matches expected ignoring case and punctuation', () => {
    const result = compareShadowingTranscript(
      'I am waiting for the review!',
      'i am waiting for the review'
    )
    expect(result.accuracy).toBe(100)
    expect(result.matchedCount).toBe(6)
    expect(result.expectedCount).toBe(6)
    expect(result.tokens.every((token) => token.status === 'matched')).toBe(true)
  })

  it('marks missed and extra words accurately using order-preserving alignment', () => {
    const result = compareShadowingTranscript(
      'We verified the rollback script on staging.',
      'We verified rollback script in on staging'
    )
    expect(result.expectedCount).toBe(7)
    expect(result.matchedCount).toBe(6)
    expect(result.accuracy).toBe(86)
    expect(result.tokens).toEqual([
      { word: 'We', status: 'matched' },
      { word: 'verified', status: 'matched' },
      { word: 'the', status: 'missed' },
      { word: 'rollback', status: 'matched' },
      { word: 'script', status: 'matched' },
      { word: 'in', status: 'extra' },
      { word: 'on', status: 'matched' },
      { word: 'staging', status: 'matched' }
    ])
  })

  it('handles empty spoken input gracefully with 0% accuracy', () => {
    const result = compareShadowingTranscript('Please check logs.', '   ')
    expect(result.accuracy).toBe(0)
    expect(result.matchedCount).toBe(0)
    expect(result.tokens.every((token) => token.status === 'missed')).toBe(true)
  })
})
