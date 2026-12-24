import type { CanonicalLesson } from '../../content/schema'

export type SrsRating = 'forgot' | 'hard' | 'good'
export type SrsCardKind = 'chunk' | 'vocab' | 'example' | 'custom'

export interface SrsCard {
  id: string
  kind: SrsCardKind
  front: string
  back: string
  hint?: string
  example?: string
  lessonId?: string
  deckId?: string
}

export interface SrsCardState {
  box: number
  intervalDays: number
  easeFactor: number
  lapses: number
  lastReviewedAt: string
  nextReviewAt: string
}

export interface CustomDeckCard {
  id: string
  front: string
  back: string
}

export interface CustomDeck {
  deckId: string
  name: string
  createdAt: string
  cards: CustomDeckCard[]
}

export interface DailyStreak {
  currentDays: number
  lastStudyDate: string | null
  activeWeekDates: string[]
}

export const MAX_CUSTOM_CARDS = 5000

const DAY_MS = 86_400_000
const FORGOT_DELAY_MS = 10 * 60_000

export function createEmptyDailyStreak(): DailyStreak {
  return {
    currentDays: 0,
    lastStudyDate: null,
    activeWeekDates: []
  }
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0)
}

function diffDaysLocal(earlierKey: string, laterKey: string): number {
  const earlier = parseLocalDateKey(earlierKey)
  const later = parseLocalDateKey(laterKey)
  return Math.round((later.getTime() - earlier.getTime()) / DAY_MS)
}

function mondayOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0)
  const day = copy.getDay() // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + diff)
  return copy
}

/** Monday of the local week of `date` as YYYY-MM-DD. */
export function weekStartKey(date: Date): string {
  return localDateKey(mondayOfWeek(date))
}

export function recordStudyDate(streak: DailyStreak, now: Date): DailyStreak {
  const todayKey = localDateKey(now)
  const mondayKey = localDateKey(mondayOfWeek(now))
  const weekDates = new Set(
    streak.activeWeekDates.filter((key) => diffDaysLocal(mondayKey, key) >= 0 && diffDaysLocal(mondayKey, key) < 7)
  )
  weekDates.add(todayKey)

  let currentDays = streak.currentDays
  if (streak.lastStudyDate === null) {
    currentDays = 1
  } else {
    const delta = diffDaysLocal(streak.lastStudyDate, todayKey)
    if (delta === 1) currentDays = streak.currentDays + 1
    else if (delta > 1 || delta < 0) currentDays = 1
  }

  return {
    currentDays,
    lastStudyDate: todayKey,
    activeWeekDates: [...weekDates].sort()
  }
}

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const

export function getCurrentWeekDays(
  streak: DailyStreak,
  now: Date
): Array<{ label: string; date: string; active: boolean; isToday: boolean }> {
  const monday = mondayOfWeek(now)
  const todayKey = localDateKey(now)
  const activeSet = new Set(streak.activeWeekDates)

  return WEEKDAY_LABELS.map((label, index) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index, 12, 0, 0, 0)
    const key = localDateKey(date)
    return {
      label,
      date: key,
      active: activeSet.has(key),
      isToday: key === todayKey
    }
  })
}

export function reviewSrsCard(
  previous: SrsCardState | undefined,
  rating: SrsRating,
  now: Date
): SrsCardState {
  const prevEase = previous?.easeFactor ?? 2.5
  const prevLapses = previous?.lapses ?? 0
  const reviewedAt = now.toISOString()

  if (rating === 'forgot') {
    return {
      box: 0,
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number((prevEase - 0.2).toFixed(2))),
      lapses: prevLapses + 1,
      lastReviewedAt: reviewedAt,
      nextReviewAt: new Date(now.getTime() + FORGOT_DELAY_MS).toISOString()
    }
  }

  if (rating === 'hard') {
    const intervalDays = previous && previous.intervalDays >= 1
      ? Math.max(1, Math.round(previous.intervalDays * 1.2))
      : 1
    return {
      box: Math.max(1, previous?.box ?? 0),
      intervalDays,
      easeFactor: Math.max(1.3, Number((prevEase - 0.15).toFixed(2))),
      lapses: prevLapses,
      lastReviewedAt: reviewedAt,
      nextReviewAt: new Date(now.getTime() + intervalDays * DAY_MS).toISOString()
    }
  }

  const nextBox = (previous?.box ?? 0) + 1
  const intervalDays = nextBox === 1
    ? 1
    : nextBox === 2
      ? 3
      : Math.max(4, Math.round((previous?.intervalDays ?? 3) * prevEase))

  return {
    box: nextBox,
    intervalDays,
    easeFactor: Math.min(3.0, Number((prevEase + 0.05).toFixed(2))),
    lapses: prevLapses,
    lastReviewedAt: reviewedAt,
    nextReviewAt: new Date(now.getTime() + intervalDays * DAY_MS).toISOString()
  }
}

export function extractLessonSrsCards(lessons: CanonicalLesson[]): SrsCard[] {
  const cards: SrsCard[] = []
  const seen = new Set<string>()
  const pushCard = (card: SrsCard) => {
    if (seen.has(card.id)) return
    seen.add(card.id)
    cards.push(card)
  }

  for (const lesson of lessons) {
    const loop = lesson.performanceTask?.mode === 'spoken' ? lesson.performanceTask.learningLoop : undefined
    if (loop) {
      for (const chunk of loop.chunks) {
        pushCard({
          id: `chunk:${lesson.lessonId}:${chunk.id}`,
          kind: 'chunk',
          front: chunk.text,
          back: chunk.meaning,
          hint: chunk.function,
          example: chunk.modelAudio.kind === 'speech-synthesis' ? chunk.modelAudio.text : chunk.modelAudio.transcript,
          lessonId: lesson.lessonId
        })
      }
    }

    for (const section of lesson.sections) {
      if (section.type !== 'language-support') continue
      for (const vocab of section.vocabulary) {
        pushCard({
          id: `vocab:${lesson.lessonId}:${vocab.word}`,
          kind: 'vocab',
          front: vocab.word,
          back: vocab.technicalMeaning || vocab.definition,
          hint: vocab.ipa,
          example: vocab.example,
          lessonId: lesson.lessonId
        })
        pushCard({
          id: `example:${lesson.lessonId}:vocab:${vocab.word}`,
          kind: 'example',
          front: vocab.example,
          back: `${vocab.word} — ${vocab.technicalMeaning || vocab.definition}`,
          hint: `Ví dụ (${vocab.word})`,
          lessonId: lesson.lessonId
        })
      }
      for (const expr of section.expressions) {
        pushCard({
          id: `expr:${lesson.lessonId}:${expr.phrase}`,
          kind: 'chunk',
          front: expr.phrase,
          back: expr.meaning,
          hint: expr.tone,
          example: expr.example,
          lessonId: lesson.lessonId
        })
        pushCard({
          id: `example:${lesson.lessonId}:expr:${expr.phrase}`,
          kind: 'example',
          front: expr.example,
          back: `${expr.phrase} — ${expr.meaning}`,
          hint: 'Câu ví dụ',
          lessonId: lesson.lessonId
        })
      }
    }
  }

  return cards
}

export function buildSrsCardCatalog(lessons: CanonicalLesson[], customDecks: CustomDeck[]): SrsCard[] {
  const customCards: SrsCard[] = customDecks.flatMap((deck) =>
    deck.cards.map((card) => ({
      id: card.id,
      kind: 'custom' as const,
      front: card.front,
      back: card.back,
      hint: deck.name,
      deckId: deck.deckId
    }))
  )
  return [...customCards, ...extractLessonSrsCards(lessons)]
}

export function buildDueSrsQueue(
  cards: SrsCard[],
  savedCardIds: string[],
  srsProgress: Record<string, SrsCardState>,
  now: Date,
  limit = 10
): { dueCards: SrsCard[]; totalSaved: number; usingSuggestedFallback: boolean } {
  const savedSet = new Set(savedCardIds)
  const pool = cards.filter((card) =>
    savedSet.has(card.id) || card.kind === 'custom' || srsProgress[card.id] !== undefined
  )

  if (pool.length === 0) {
    const suggested = cards.filter((card) => card.kind === 'chunk').slice(0, Math.min(5, limit))
    return { dueCards: suggested, totalSaved: 0, usingSuggestedFallback: true }
  }

  const nowMs = now.getTime()
  const due = pool.filter((card) => {
    const state = srsProgress[card.id]
    return !state || new Date(state.nextReviewAt).getTime() <= nowMs
  })

  due.sort((left, right) => {
    const leftState = srsProgress[left.id]
    const rightState = srsProgress[right.id]
    if (leftState && rightState) {
      return new Date(leftState.nextReviewAt).getTime() - new Date(rightState.nextReviewAt).getTime()
    }
    if (leftState) return -1
    if (rightState) return 1
    return 0
  })

  return {
    dueCards: due.slice(0, limit),
    totalSaved: pool.length,
    usingSuggestedFallback: false
  }
}

export function countCustomDeckCards(customDecks: CustomDeck[]): number {
  return customDecks.reduce((total, deck) => total + deck.cards.length, 0)
}

/** How many of the incoming cards will not fit, given how many custom cards are already stored. */
export function countCardsOverLimit(incoming: number, existing: number): number {
  return Math.max(0, incoming - Math.max(0, MAX_CUSTOM_CARDS - existing))
}

/** A quoted CSV field: it opens at the line start or after a separator and closes before one or at the end. */
const QUOTED_FIELD = /(^|[\t;|,]| - )(\s*)("(?:[^"]|"")*")(?=\s*(?:$|[\t;|,]| - ))/g

function unquote(field: string): string {
  return /^"(?:[^"]|"")*"$/.test(field) ? field.slice(1, -1).replace(/""/g, '"').trim() : field
}

function splitDeckLine(line: string): [string, string] | null {
  // Separators inside a quoted field are text, so hide them while looking for the split point.
  const masked = line.replace(QUOTED_FIELD, (_match, before: string, space: string, field: string) =>
    before + space + '_'.repeat(field.length))
  for (const separator of ['\t', ';', '|', ' - ', ',']) {
    const index = masked.indexOf(separator)
    if (index > 0) {
      const front = unquote(line.slice(0, index).trim())
      const back = unquote(line.slice(index + separator.length).trim())
      if (front && back) return [front, back]
    }
  }
  return null
}

function isHeaderPair(front: string, back: string): boolean {
  const f = front.toLowerCase()
  const b = back.toLowerCase()
  return (f === 'từ' || f === 'word' || f === 'front' || f === 'english')
    && (b === 'nghĩa' || b === 'meaning' || b === 'back' || b === 'vietnamese')
}

export function parseDeckTextList(raw: string): Array<{ front: string; back: string }> {
  const rows: Array<{ front: string; back: string }> = []
  const lines = raw.split(/\r?\n/u)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const pair = splitDeckLine(trimmed)
    if (!pair) continue
    const [front, back] = pair
    if (rows.length === 0 && isHeaderPair(front, back)) continue
    rows.push({ front, back })
  }
  return rows
}

export function parseDeckFileContent(
  fileName: string,
  content: string
): Array<{ front: string; back: string }> {
  if (fileName.toLowerCase().endsWith('.json')) {
    try {
      const parsed: unknown = JSON.parse(content)
      if (!Array.isArray(parsed)) return []
      const rows: Array<{ front: string; back: string }> = []
      for (const item of parsed) {
        if (Array.isArray(item) && item.length >= 2) {
          const front = String(item[0] ?? '').trim()
          const back = String(item[1] ?? '').trim()
          if (front && back) rows.push({ front, back })
        } else if (item && typeof item === 'object') {
          const record = item as Record<string, unknown>
          const front = String(record.front ?? record.word ?? record.phrase ?? '').trim()
          const back = String(record.back ?? record.meaning ?? record.definition ?? '').trim()
          if (front && back) rows.push({ front, back })
        }
      }
      return rows
    } catch {
      return []
    }
  }
  return parseDeckTextList(content)
}
