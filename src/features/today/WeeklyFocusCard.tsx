import { useState } from 'react'
import { useAppStore } from '../../shared/hooks/useAppStore'
import { countPreparedStories } from '../../domain/progress/weeklySummary'
import { StoryBankPanel } from './StoryBankPanel'

/** "Mục tiêu tuần": switches the weekly focus and shows how many of the two STAR stories are written. */
export function WeeklyFocusCard() {
  const weeklyFocus = useAppStore((state) => state.learnerPreferences.weeklyFocus)
  const updateLearnerPreferences = useAppStore((state) => state.updateLearnerPreferences)
  const storyBank = useAppStore((state) => state.storyBank)
  const starTexts = useAppStore((state) => state.starTexts)
  const [panelOpen, setPanelOpen] = useState(false)
  const prepared = countPreparedStories(storyBank, starTexts)
  const pressed = weeklyFocus === 'star-interview'

  return (
    <section aria-label="Mục tiêu tuần" className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-black uppercase text-cyan-200">Mục tiêu tuần</h2>
          <p className="mt-1 text-sm text-zinc-300">STAR {Math.min(prepared, 2)}/2 câu chuyện phỏng vấn đã soạn đủ bốn phần.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={pressed}
            onClick={() => updateLearnerPreferences({ weeklyFocus: pressed ? 'general' : 'star-interview' })}
            className={`rounded-xl border px-3 py-2 text-sm font-bold ${pressed ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100' : 'border-zinc-700 text-zinc-200 hover:border-cyan-400'}`}
          >
            Chuẩn bị 2 câu STAR
          </button>
          <button
            type="button"
            aria-expanded={panelOpen}
            onClick={() => setPanelOpen((open) => !open)}
            className="rounded-xl border border-zinc-700 px-3 py-2 text-sm font-bold text-zinc-200 hover:border-cyan-400"
          >
            Soạn câu chuyện STAR
          </button>
        </div>
      </div>
      {panelOpen && <StoryBankPanel onClose={() => setPanelOpen(false)} />}
    </section>
  )
}
