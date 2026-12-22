import { useState } from 'react'
import { X } from 'lucide-react'
import { STORY_COMPETENCIES } from '../../content/schema'
import { STAR_PARTS, STAR_PART_LABELS, STAR_PART_MAX, type StarPart } from '../../domain/progress/starStories'
import { useAppStore } from '../../shared/hooks/useAppStore'
import { useUnsavedWork } from '../../shared/hooks/useUnsavedWork'

const SLOT_COUNT = 2

const COMPETENCY_LABELS: Record<(typeof STORY_COMPETENCIES)[number], string> = {
  ownership: 'Chủ động nhận trách nhiệm (ownership)',
  conflict: 'Xử lý bất đồng (conflict)',
  failure: 'Thất bại và bài học (failure)',
  leadership: 'Dẫn dắt (leadership)',
  ambiguity: 'Yêu cầu chưa rõ (ambiguity)',
  influence: 'Thuyết phục (influence)',
  mentoring: 'Hướng dẫn người khác (mentoring)',
  delivery: 'Giao hàng đúng hạn (delivery)'
}

interface Draft {
  label: string
  competency: string
  parts: Record<StarPart, string>
}

function StorySlot({ slot, onStatus }: { slot: number; onStatus: (message: string) => void }) {
  const story = useAppStore((state) => state.storyBank[slot - 1])
  const text = useAppStore((state) => (story ? state.starTexts[story.id] : undefined))
  const saveStarStory = useAppStore((state) => state.saveStarStory)
  const savedCount = useAppStore((state) => state.storyBank.length)
  const [draft, setDraft] = useState<Draft>(() => ({
    label: story?.label ?? '',
    competency: story?.competencyIds[0] ?? '',
    parts: { situation: text?.situation ?? '', task: text?.task ?? '', action: text?.action ?? '', result: text?.result ?? '' }
  }))

  const saved = {
    label: story?.label ?? '',
    competency: story?.competencyIds[0] ?? '',
    parts: { situation: text?.situation ?? '', task: text?.task ?? '', action: text?.action ?? '', result: text?.result ?? '' }
  }
  const dirty = draft.label !== saved.label || draft.competency !== saved.competency || STAR_PARTS.some((part) => draft.parts[part] !== saved.parts[part])
  useUnsavedWork(dirty, `nháp câu chuyện STAR ${slot} chưa lưu`)

  const save = () => {
    if (!story && savedCount < slot - 1) {
      onStatus(`Hãy lưu câu chuyện ${slot - 1} trước.`)
      return
    }
    const result = saveStarStory({ id: story?.id, label: draft.label, competency: draft.competency, ...draft.parts })
    onStatus(result.ok ? `Đã lưu câu chuyện ${slot}.` : result.reason)
  }

  return (
    <fieldset aria-label={`Câu chuyện ${slot}`} className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
      <legend className="px-1 text-sm font-bold text-zinc-200">Câu chuyện {slot}</legend>
      <label className="block text-sm font-semibold text-zinc-200">
        Nhãn câu chuyện {slot}
        <input
          type="text"
          maxLength={60}
          value={draft.label}
          onChange={(event) => setDraft({ ...draft, label: event.target.value })}
          className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
        />
      </label>
      <label className="block text-sm font-semibold text-zinc-200">
        Năng lực chính của câu chuyện {slot}
        <select
          value={draft.competency}
          onChange={(event) => setDraft({ ...draft, competency: event.target.value })}
          className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
        >
          <option value="">Chọn năng lực…</option>
          {STORY_COMPETENCIES.map((id) => <option key={id} value={id}>{COMPETENCY_LABELS[id]}</option>)}
        </select>
      </label>
      {STAR_PARTS.map((part) => (
        <label key={part} className="block text-sm font-semibold text-zinc-200">
          {STAR_PART_LABELS[part]} — câu {slot}
          <textarea
            rows={3}
            maxLength={STAR_PART_MAX}
            lang="en"
            value={draft.parts[part]}
            onChange={(event) => setDraft({ ...draft, parts: { ...draft.parts, [part]: event.target.value } })}
            className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
          />
        </label>
      ))}
      <button type="button" onClick={save} className="rounded-xl bg-purple-700 px-4 py-2 font-bold">Lưu câu chuyện {slot}</button>
    </fieldset>
  )
}

/** Two STAR story slots; the text is saved on this device only and never goes into a backup. */
export function StoryBankPanel({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<string | null>(null)
  return (
    <div className="mt-4 space-y-4 rounded-xl border border-cyan-500/30 bg-zinc-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-zinc-300">Nội dung STAR chỉ nằm trong trình duyệt này và không có trong backup; nhãn câu chuyện thì có trong backup.</p>
        <button type="button" onClick={onClose} aria-label="Đóng soạn câu chuyện STAR" className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white">
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      {Array.from({ length: SLOT_COUNT }, (_, index) => <StorySlot key={index} slot={index + 1} onStatus={setStatus} />)}
      {status && <p role="status" className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-3 text-sm">{status}</p>}
    </div>
  )
}
