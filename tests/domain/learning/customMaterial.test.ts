import { describe, expect, it } from 'vitest'
import { getLanguageProfile } from '@/domain/language/languageConfig'
import {
  buildCustomMaterialPractice,
  normalizeSubtitleTranscript,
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

  it('strips SRT and VTT timestamps, cue indices, and tags then merges broken lines into full sentences', () => {
    const srt = [
      '1',
      '00:00:01,000 --> 00:00:03,200',
      '<i>We noticed a latency spike</i>',
      '',
      '2',
      '00:00:03,300 --> 00:00:05,800',
      'on the checkout API this morning.',
      '',
      '3',
      '00:00:06,000 --> 00:00:08,500',
      'Could you check the rollback logs?'
    ].join('\n')

    expect(normalizeSubtitleTranscript(srt)).toBe(
      'We noticed a latency spike on the checkout API this morning. Could you check the rollback logs?'
    )

    const vtt = [
      'WEBVTT',
      'Kind: captions',
      'Language: en',
      '',
      '00:00.500 --> 00:02.400 align:start position:0%',
      'First<00:00.900><c> we deploy</c> to staging.',
      '',
      '00:02.600 --> 00:04.800',
      'Then we verify metrics!'
    ].join('\n')

    const sentences = splitMaterialSentences(vtt)
    expect(sentences).toEqual([
      'First we deploy to staging.',
      'Then we verify metrics!'
    ])
  })
})
