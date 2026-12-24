import { useState } from 'react'
import { useAppStore } from '../../shared/hooks/useAppStore'
import { WEEKLY_GOAL_MAX, WEEKLY_GOAL_MIN } from '../../infrastructure/storage/learnerPreferences'

/** Number field for the weekly study goal; invalid input is rejected with a message and never saved. */
export function WeeklyGoalField({ onMessage }: { onMessage: (message: string) => void }) {
  const saved = useAppStore((state) => state.learnerPreferences.weeklyGoalMinutes)
  const updateLearnerPreferences = useAppStore((state) => state.updateLearnerPreferences)
  const [{ base, draft }, setField] = useState(() => ({ base: saved, draft: String(saved) }))
  const setDraft = (next: string) => setField({ base, draft: next })
  // Another tab may change the goal: an untouched field follows it, an edited one is left alone.
  if (base !== saved) setField({ base: saved, draft: draft === String(base) ? String(saved) : draft })

  const save = () => {
    const text = draft.trim()
    const value = /^\d+$/u.test(text) ? Number(text) : Number.NaN
    if (!Number.isInteger(value) || value < WEEKLY_GOAL_MIN || value > WEEKLY_GOAL_MAX) {
      onMessage(`Mục tiêu tuần phải là số nguyên từ ${WEEKLY_GOAL_MIN} đến ${WEEKLY_GOAL_MAX} phút; chưa lưu thay đổi.`)
      return
    }
    updateLearnerPreferences({ weeklyGoalMinutes: value })
    onMessage(`Đã lưu mục tiêu ${value} phút mỗi tuần.`)
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
      <label className="block text-sm font-semibold text-zinc-200">
        Mục tiêu học mỗi tuần (phút)
        <input
          type="text"
          inputMode="numeric"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white sm:max-w-xs"
        />
      </label>
      <p className="mt-2 text-xs text-zinc-400">Từ {WEEKLY_GOAL_MIN} đến {WEEKLY_GOAL_MAX} phút; mặc định 240 (4 giờ).</p>
      <button type="button" onClick={save} className="mt-3 rounded-xl bg-purple-700 px-4 py-2 font-bold">Lưu mục tiêu tuần</button>
    </div>
  )
}
