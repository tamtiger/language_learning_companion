import { useState } from 'react'
import { X } from 'lucide-react'
import { STORY_COMPETENCIES } from '../../content/schema'
import type { StoryEntry } from '../../domain/progress/storyBank'
import type { StarStoryText } from '../../infrastructure/storage/starStoryText'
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

function toDraft(story: StoryEntry | undefined, text: StarStoryText | undefined): Draft {
  return {
    label: story?.label ?? '',
    competency: story?.competencyIds[0] ?? '',
    parts: { situation: text?.situation ?? '', task: text?.task ?? '', action: text?.action ?? '', result: text?.result ?? '' }
  }
}

const sameDraft = (a: Draft, b: Draft) =>
  a.label === b.label && a.competency === b.competency && STAR_PARTS.every((part) => a.parts[part] === b.parts[part])

/** `storyId` is the story the draft belongs to; `slotId` and `base` are what the slot last showed as saved. */
function editingOf(story: StoryEntry | undefined, text: StarStoryText | undefined) {
  const base = toDraft(story, text)
  return { storyId: story?.id, slotId: story?.id, base, draft: base }
}

function StorySlot({ slot, onStatus }: { slot: number; onStatus: (message: string) => void }) {
  const story = useAppStore((state) => state.storyBank[slot - 1])
  const text = useAppStore((state) => (story ? state.starTexts[story.id] : undefined))
  const saveStarStory = useAppStore((state) => state.saveStarStory)
  const savedCount = useAppStore((state) => state.storyBank.length)
  const [editing, setEditing] = useState(() => editingOf(story, text))
  const { draft, storyId } = editing
  const setDraft = (next: Draft) => setEditing((current) => ({ ...current, draft: next }))

  // Another tab may change what is saved: an untouched draft follows it, an edited one stays with its own story.
  const saved = toDraft(story, text)
  // A draft whose story is gone and that has been emptied starts over as a new one.
  const orphanCleared = Boolean(storyId) && storyId !== story?.id && sameDraft(draft, toDraft(undefined, undefined))
  if (orphanCleared || editing.slotId !== story?.id || !sameDraft(editing.base, saved)) {
    setEditing((current) => orphanCleared || sameDraft(current.draft, current.base)
      ? editingOf(story, text)
      : { ...current, slotId: story?.id, base: saved })
  }
  const dirty = !sameDraft(draft, saved)
  useUnsavedWork(dirty, `nháp câu chuyện STAR ${slot} chưa lưu`)

  const save = () => {
    const { storyBank } = useAppStore.getState()
    const exists = storyBank.some((item) => item.id === storyId)
    if (storyId && !exists) {
      onStatus('Câu chuyện này đã bị xóa ở tab khác nên không được lưu lại. Chữ vẫn còn trên màn hình để bạn chép ra; xóa trống các ô để ô này dùng lại được.')
      return
    }
    if (!exists && savedCount < slot - 1) {
      onStatus(`Hãy lưu câu chuyện ${slot - 1} trước.`)
      return
    }
    if (!exists && story && story.id !== storyId && savedCount >= SLOT_COUNT) {
      onStatus('Tab khác đã lưu đủ câu chuyện nên nháp này chưa được lưu; hãy chép nội dung ra nơi khác nếu cần giữ.')
      return
    }
    const result = saveStarStory({ id: storyId, label: draft.label, competency: draft.competency, ...draft.parts })
    if (!result.ok) {
      onStatus(result.reason)
      return
    }
    const state = useAppStore.getState()
    const current = state.storyBank[slot - 1]
    setEditing(editingOf(current, current ? state.starTexts[current.id] : undefined))
    const position = state.storyBank.findIndex((item) => item.id === result.id) + 1
    const { status } = state.persistence
    onStatus(status === 'write-failed' || status === 'quarantined'
      ? `Không ghi được tiến độ nên câu chuyện ${position} chưa được lưu đầy đủ; nó mới chỉ nằm trong tab này.`
      : `Đã lưu câu chuyện ${position}.`)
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
