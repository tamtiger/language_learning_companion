import { countPreparedStories } from '../../domain/progress/weeklySummary'
import { sumThisWeek } from '../../domain/progress/studyTime'
import { useAppStore } from '../../shared/hooks/useAppStore'

/** This week's study minutes against the goal, and how many STAR stories are written. */
export function WeekBlock() {
  const studyLog = useAppStore((state) => state.studyLog)
  const goal = useAppStore((state) => state.learnerPreferences.weeklyGoalMinutes)
  const storyBank = useAppStore((state) => state.storyBank)
  const starTexts = useAppStore((state) => state.starTexts)
  const prepared = Math.min(countPreparedStories(storyBank, starTexts), 2)
  return (
    <section aria-labelledby="week-block-title" className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
      <h2 id="week-block-title" className="text-lg font-bold">Tuần này</h2>
      <p className="mt-2 text-2xl font-black">{sumThisWeek(studyLog, new Date())}/{goal} phút</p>
      <p className="mt-1 text-sm text-zinc-300">STAR {prepared}/2</p>
    </section>
  )
}
