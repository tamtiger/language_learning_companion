import type { LearningLoopV1 } from '../../content/schema'
import { countLanguageUnits, type LanguageProfile } from '../language/language_config'

export interface CustomMaterialPractice {
  title: string
  unitCount: number
  unitLabel: string
  chunks: LearningLoopV1['chunks']
  srsCards: Array<{ front: string; back: string }>
}

export type CustomMaterialBuildResult =
  | { ok: true; practice: CustomMaterialPractice }
  | { ok: false; error: string }

/** Split pasted emails, docs, or transcripts into manageable practice sentences. */
export function splitMaterialSentences(rawText: string, maxSentences = 6): string[] {
  const cleaned = rawText.replace(/\r\n/gu, '\n').replace(/\s+/gu, ' ').trim()
  if (!cleaned) return []

  const roughSentences = cleaned
    .split(/(?<=[.!?。！？])\s+|(?<=[。！？])/gu)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 12)

  return roughSentences.slice(0, maxSentences)
}

function buildMaskedSlotSentence(sentence: string): { text: string; slots: string[] } {
  const words = sentence.split(/\s+/u)
  const longestWord = words
    .map((word) => word.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/gu, ''))
    .find((word) => word.length >= 6)

  if (!longestWord) {
    return { text: sentence, slots: ['từ khóa'] }
  }

  return {
    text: sentence.replace(longestWord, '___'),
    slots: ['từ khóa']
  }
}

/** Build local GuidedShadowing chunks and SRS cards from user-pasted real material. */
export function buildCustomMaterialPractice({
  title,
  rawText,
  profile
}: {
  title: string
  rawText: string
  profile: LanguageProfile
}): CustomMaterialBuildResult {
  const sentences = splitMaterialSentences(rawText)
  if (sentences.length === 0) {
    return {
      ok: false,
      error: 'Hãy dán ít nhất 1–2 câu hoàn chỉnh (tối thiểu ~12 ký tự) từ email, docs hoặc transcript để tách bài luyện.'
    }
  }

  const chunks: LearningLoopV1['chunks'] = sentences.map((sentence, index) => {
    const masked = buildMaskedSlotSentence(sentence)
    return {
      id: `custom-mat-${index + 1}`,
      function: `Câu ${index + 1}`,
      text: masked.text,
      meaning: `Tài liệu "${title.trim() || 'Tài liệu của bạn'}": nhại theo câu gốc — "${sentence}"`,
      slots: masked.slots,
      modelAudio: {
        kind: 'speech-synthesis',
        text: sentence,
        locale: profile.ttsLocale,
        voiceHints: profile.ttsVoiceHints
      }
    }
  })

  const srsCards = sentences.map((sentence, index) => ({
    front: sentence,
    back: `Trích từ "${title.trim() || 'Tài liệu cá nhân'}" (Câu ${index + 1})`
  }))

  return {
    ok: true,
    practice: {
      title: title.trim() || 'Tài liệu cá nhân',
      unitCount: countLanguageUnits(rawText, profile.unitMode),
      unitLabel: profile.unitLabel,
      chunks,
      srsCards
    }
  }
}
