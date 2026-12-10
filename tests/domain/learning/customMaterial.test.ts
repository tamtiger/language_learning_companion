import { describe, expect, it } from 'vitest'
import { getLanguageProfile } from '@/domain/language/languageConfig'
import {
  buildCustomMaterialPractice,
  splitMaterialSentences
} from '@/domain/learning/customMaterial'

describe('custom_material local practice builder', () => {
  it('splits real emails or transcripts into clean practice sentences', () => {
    const sentences = splitMaterialSentences(
      'Hi team, let me share a quick update on the billing rollout. Yesterday we verified the webhook fix! Could you double check staging logs before 3 PM?'
    )
    expect(sentences).toHaveLength(3)
    expect(sentences[0]).toContain('quick update')
  })

  it('builds GuidedShadowing chunks, SRS cards, and unit count using active language profile', () => {
    const profile = getLanguageProfile('en', 'vi')
    const built = buildCustomMaterialPractice({
      title: 'Client Email',
      rawText: 'Thanks for flagging the invoice delay early. I am checking the gateway logs right now.',
      profile
    })

    expect(built.ok).toBe(true)
    if (!built.ok) throw new Error('Expected valid material practice')
    expect(built.practice.chunks.length).toBe(2)
    expect(built.practice.chunks[0]?.modelAudio.kind).toBe('speech-synthesis')
    expect(built.practice.srsCards).toHaveLength(2)
    expect(built.practice.unitCount).toBe(15)
  })

  it('fails gracefully when input has no usable sentences', () => {
    const result = buildCustomMaterialPractice({
      title: 'Empty',
      rawText: '   ok   ',
      profile: getLanguageProfile('en', 'vi')
    })
    expect(result.ok).toBe(false)
  })
})
