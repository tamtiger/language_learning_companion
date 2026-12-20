import type { CanonicalLesson } from '../../../content/schema'
import type { FluencyPrompt } from '../../../domain/learning/fluency'

export interface FluencyPromptGroup {
  label: string
  items: FluencyPrompt[]
}

/** Splits the topics into spoken lessons that have a phrase loop and everything else; empty groups are dropped. */
export function groupFluencyPrompts(lessons: readonly CanonicalLesson[], prompts: readonly FluencyPrompt[]): FluencyPromptGroup[] {
  const spokenIds = new Set(lessons
    .filter((lesson) => lesson.performanceTask?.mode === 'spoken' && Boolean(lesson.performanceTask.learningLoop))
    .map((lesson) => lesson.lessonId))
  return [
    { label: 'Bài nói có luyện cụm', items: prompts.filter((item) => spokenIds.has(item.lessonId)) },
    { label: 'Bài khác (luyện theo cụm ngôn ngữ)', items: prompts.filter((item) => !spokenIds.has(item.lessonId)) }
  ].filter((group) => group.items.length > 0)
}
