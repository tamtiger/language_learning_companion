import { STORY_COMPETENCIES } from '../../content/schema'
import { MAX_LABEL_LENGTH, type StoryCompetency } from './storyBank'

export const STAR_PARTS = ['situation', 'task', 'action', 'result'] as const
export type StarPart = (typeof STAR_PARTS)[number]
export const STAR_PART_MAX = 600

export const STAR_PART_LABELS: Record<StarPart, string> = {
  situation: 'Tình huống (Situation)',
  task: 'Nhiệm vụ (Task)',
  action: 'Hành động (Action)',
  result: 'Kết quả (Result)'
}

export interface StarStoryInput {
  /** Set to update an existing story; omit to create one. */
  id?: string
  label: string
  competency: string
  situation: string
  task: string
  action: string
  result: string
}

export type StarStoryCheck =
  | { ok: true; label: string; competency: StoryCompetency; parts: Record<StarPart, string> }
  | { ok: false; reason: string }

/** Validates one STAR story; the reason is Vietnamese and safe to show to the learner. */
export function checkStarStoryInput(input: StarStoryInput): StarStoryCheck {
  const label = input.label.trim()
  if (label.length === 0) return { ok: false, reason: 'Nhãn câu chuyện không được để trống.' }
  if (label.length > MAX_LABEL_LENGTH) return { ok: false, reason: `Nhãn tối đa ${MAX_LABEL_LENGTH} ký tự.` }
  if (!(STORY_COMPETENCIES as readonly string[]).includes(input.competency)) {
    return { ok: false, reason: 'Hãy chọn một năng lực cho câu chuyện.' }
  }
  const parts = {} as Record<StarPart, string>
  for (const part of STAR_PARTS) {
    const value = input[part].trim()
    if (value.length === 0) return { ok: false, reason: `Phần "${STAR_PART_LABELS[part]}" không được để trống.` }
    if (value.length > STAR_PART_MAX) return { ok: false, reason: `Phần "${STAR_PART_LABELS[part]}" tối đa ${STAR_PART_MAX} ký tự.` }
    parts[part] = value
  }
  return { ok: true, label, competency: input.competency as StoryCompetency, parts }
}
