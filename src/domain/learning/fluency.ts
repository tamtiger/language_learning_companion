import type { CanonicalLesson, ModelAudioSource } from '../../content/schema'

export const FLUENCY_ROUND_SECONDS = [60, 45, 30] as const
export type FluencyRoundTarget = typeof FLUENCY_ROUND_SECONDS[number]
export type HintLevel = 'easy' | 'medium' | 'hard'

export interface FluencyRoundRecord {
  roundIndex: 0 | 1 | 2
  targetSeconds: FluencyRoundTarget
  actualSeconds: number
  completedAt: string
}

export interface FluencySummary {
  completedRounds: number
  totalSeconds: number
  roundDurations: number[]
  withinTargetCount: number
}

export interface FluencyChunkItem {
  id: string
  text: string
  function: string
  meaning: string
  slots: string[]
  stressPattern?: string
  modelAudio: ModelAudioSource
}

export interface FluencyPrompt {
  id: string
  lessonId: string
  title: string
  scenario: string
  prompt: string
  cueVietnamese: string
  keyChunks: FluencyChunkItem[]
}

export interface HintedChunkView {
  displayText: string | null
  showTranscript: boolean
  showStress: boolean
  cueLabel: string
}

export interface MicroDictationItem {
  id: string
  maskedText: string
  expectedPhrase: string
  fullText: string
  meaning: string
  modelAudio: ModelAudioSource
  linkingHint: string
}

const FUNCTION_LINKING_WORDS = new Set([
  'to', 'the', 'of', 'in', 'on', 'at', 'for', 'with', 'from', 'by', 'about',
  'that', 'we', 'it', 'is', 'are', 'have', 'has', 'can', 'would', 'should',
  'will', 'going', 'into', 'out', 'up', 'back', 'as', 'and', 'but', 'or',
  'so', 'a', 'an'
])

function fillChunkSlots(
  template: string,
  slots: string[],
  slotValues: Record<string, string>,
  chunkId: string
): string {
  let slotIdx = 0
  return template.replace(/___/gu, () => {
    const slot = slots[slotIdx]
    slotIdx += 1
    const filled = slot ? slotValues[`${chunkId}:${slot}`]?.trim() : ''
    return filled || '___'
  })
}

function maskMediumChunkText(template: string): string {
  let maskedWords = 0
  return template
    .split(/(\s+)/u)
    .map((part) => {
      if (/^\s+$/u.test(part) || part.includes('___')) return part
      const clean = part.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/gu, '')
      if (clean.length > 4 && maskedWords < 2) {
        maskedWords += 1
        const prefix = part.slice(0, part.indexOf(clean))
        const suffix = part.slice(part.indexOf(clean) + clean.length)
        return `${prefix}___${suffix}`
      }
      return part
    })
    .join('')
}

/** Compute scaffolded text, transcript, and stress visibility across 3 hint levels. */
export function buildHintedChunkView(
  chunk: Pick<FluencyChunkItem, 'id' | 'text' | 'function' | 'meaning' | 'slots' | 'stressPattern'>,
  slotValues: Record<string, string>,
  hintLevel: HintLevel,
  defaultShowText: boolean,
  defaultShowTranscript: boolean
): HintedChunkView {
  if (hintLevel === 'hard') {
    return {
      displayText: null,
      showTranscript: false,
      showStress: false,
      cueLabel: chunk.meaning
    }
  }

  if (hintLevel === 'medium') {
    return {
      displayText: defaultShowText ? maskMediumChunkText(chunk.text) : null,
      showTranscript: false,
      showStress: defaultShowText && Boolean(chunk.stressPattern),
      cueLabel: chunk.meaning
    }
  }

  return {
    displayText: defaultShowText ? fillChunkSlots(chunk.text, chunk.slots, slotValues, chunk.id) : null,
    showTranscript: defaultShowTranscript,
    showStress: defaultShowText && Boolean(chunk.stressPattern),
    cueLabel: chunk.meaning
  }
}

function stripEdgePunctuation(value: string): string {
  return value.replace(/^[.,!?;:"'()[\]]+|[.,!?;:"'()[\]]+$/gu, '')
}

function normalizeDictationValue(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:"'()[\]]+/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

/** Build a short listening micro-dictation focusing on reduced function/linking phrases. */
export function buildMicroDictationItem(
  id: string,
  transcript: string,
  meaning: string,
  modelAudio: ModelAudioSource
): MicroDictationItem {
  const tokens: Array<{ raw: string; clean: string; start: number; end: number }> = []
  const tokenRegex = /\S+/gu
  let match: RegExpExecArray | null = tokenRegex.exec(transcript)
  while (match !== null) {
    tokens.push({
      raw: match[0],
      clean: stripEdgePunctuation(match[0]).toLowerCase(),
      start: match.index,
      end: match.index + match[0].length
    })
    match = tokenRegex.exec(transcript)
  }

  const validIndices = tokens
    .map((token, index) => ({ token, index }))
    .filter(({ token }) => token.clean.length > 0 && !token.raw.includes('___'))

  const linkingMatch = validIndices.find(({ token }) => FUNCTION_LINKING_WORDS.has(token.clean))
  const anchorIndex = linkingMatch?.index
    ?? validIndices[Math.floor(validIndices.length / 2)]?.index
    ?? 0

  let spanStart = anchorIndex
  let spanEnd = anchorIndex
  if (anchorIndex + 1 < tokens.length && !tokens[anchorIndex + 1].raw.includes('___')) {
    spanEnd = anchorIndex + 1
  } else if (anchorIndex > 0 && !tokens[anchorIndex - 1].raw.includes('___')) {
    spanStart = anchorIndex - 1
  }

  const first = tokens[spanStart]
  const last = tokens[spanEnd]
  if (!first || !last) {
    return {
      id,
      maskedText: '[ ___ ]',
      expectedPhrase: stripEdgePunctuation(transcript),
      fullText: transcript,
      meaning,
      modelAudio,
      linkingHint: 'Nghe cụm từ chức năng / nối âm thường đọc lướt khi nói nhanh.'
    }
  }

  const rawSlice = transcript.slice(first.start, last.end)
  const expectedPhrase = stripEdgePunctuation(rawSlice)
  const trailingPunct = rawSlice.match(/[.,!?;:]+$/u)?.[0] ?? ''
  const maskedText = `${transcript.slice(0, first.start)}[ ___ ]${trailingPunct}${transcript.slice(last.end)}`

  return {
    id,
    maskedText,
    expectedPhrase,
    fullText: transcript,
    meaning,
    modelAudio,
    linkingHint: 'Chú ý cụm từ chức năng / nối âm thường được đọc lướt ở tốc độ tự nhiên.'
  }
}

/** Check learner micro-dictation input ignoring case, extra spaces, and punctuation. */
export function checkMicroDictationAnswer(
  input: string,
  expectedPhrase: string
): { exact: boolean; normalizedInput: string; normalizedExpected: string } {
  const normalizedInput = normalizeDictationValue(input)
  const normalizedExpected = normalizeDictationValue(expectedPhrase)
  return {
    exact: normalizedExpected.length > 0 && normalizedInput === normalizedExpected,
    normalizedInput,
    normalizedExpected
  }
}

/** Build lesson prompts for 60-45-30s fluency drills, prioritizing spoken lessons. */
export function buildFluencyPrompts(lessons: CanonicalLesson[]): FluencyPrompt[] {
  const ordered = lessons
    .filter((lesson) => Boolean(lesson.performanceTask))
    .sort((a, b) => {
      const aSpoken = a.performanceTask?.mode === 'spoken' && Boolean(a.performanceTask.learningLoop) ? 0 : 1
      const bSpoken = b.performanceTask?.mode === 'spoken' && Boolean(b.performanceTask.learningLoop) ? 0 : 1
      return aSpoken - bSpoken
    })

  return ordered.flatMap((lesson) => {
    const task = lesson.performanceTask
    if (!task) return []
    const chunks: FluencyChunkItem[] = task.mode === 'spoken' && task.learningLoop
      ? task.learningLoop.chunks.map((chunk) => ({
          id: chunk.id,
          text: chunk.text,
          function: chunk.function,
          meaning: chunk.meaning,
          slots: chunk.slots,
          stressPattern: chunk.stressPattern,
          modelAudio: chunk.modelAudio
        }))
      : lesson.sections
          .filter((section) => section.type === 'language-support')
          .flatMap((section) => section.expressions.map((expr, idx) => ({
            id: `expr-${lesson.lessonId}-${idx}`,
            text: expr.phrase,
            function: expr.phrase,
            meaning: expr.meaning,
            slots: [],
            modelAudio: {
              kind: 'speech-synthesis' as const,
              text: expr.example,
              locale: 'en-US',
              voiceHints: ['English']
            }
          })))
          .slice(0, 4)

    return [{
      id: `fluency:${lesson.lessonId}`,
      lessonId: lesson.lessonId,
      title: lesson.title,
      scenario: task.scenario,
      prompt: task.performancePrompt,
      cueVietnamese: `${lesson.summary}${lesson.learningObjectives[0] ? ` (${lesson.learningObjectives[0]})` : ''}`,
      keyChunks: chunks
    }]
  })
}

/** Summarize completed 60-45-30s fluency rounds for learner feedback. */
export function summarizeFluencySession(rounds: FluencyRoundRecord[]): FluencySummary {
  const ordered = [...rounds].sort((a, b) => a.roundIndex - b.roundIndex)
  const totalSeconds = ordered.reduce((sum, round) => sum + round.actualSeconds, 0)
  const withinTargetCount = ordered.filter((round) => round.actualSeconds <= round.targetSeconds).length
  return {
    completedRounds: ordered.length,
    totalSeconds,
    roundDurations: ordered.map((round) => round.actualSeconds),
    withinTargetCount
  }
}
