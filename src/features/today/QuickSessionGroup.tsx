import { ArrowRight, ChevronDown, Compass, FileText, Layers, Plus, Search, Timer, Zap } from 'lucide-react'
import type { CanonicalLesson } from '../../content/schema'

interface QuickSessionGroupProps {
  dueCount: number
  totalSaved: number
  usingSuggestedFallback: boolean
  quickSpokenLesson: CanonicalLesson | undefined
  onStartLesson: (lessonId: string) => void
  onStartQuickPractice?: (lessonId: string) => void
  onStartSrsReview?: () => void
  onStartFluencyDrill?: (lessonId?: string) => void
  onStartCustomMaterial?: () => void
  onStartInterviewMock?: () => void
  onToggleDeck: (trigger: HTMLElement) => void
  onToggleLookup: (trigger: HTMLElement) => void
  onTogglePlacement: (trigger: HTMLElement) => void
}

/** The short-session buttons, folded into one group so the mission stays the single obvious action. */
export function QuickSessionGroup({
  dueCount, totalSaved, usingSuggestedFallback, quickSpokenLesson,
  onStartLesson, onStartQuickPractice, onStartSrsReview, onStartFluencyDrill, onStartCustomMaterial, onStartInterviewMock,
  onToggleDeck, onToggleLookup, onTogglePlacement
}: QuickSessionGroupProps) {
  return (
    <details data-quick-group className="group rounded-lg border border-purple-500/35 bg-zinc-900/60 p-4 sm:p-5">
      <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300">
        <span className="block">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amber-300">
            <Zap aria-hidden="true" className="h-4 w-4" />
            Ít thời gian · Nhớ sâu & phản xạ
          </span>
          <h3 className="mt-1 text-lg font-black text-white sm:text-xl">Phiên nhanh 3–5 phút</h3>
          <span className="mt-1 block text-sm text-zinc-300">
            {usingSuggestedFallback ? `${dueCount} cụm gợi ý` : `${dueCount} thẻ đến hạn`}
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
      </summary>

      <div className="mt-3 flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-zinc-300">
          {usingSuggestedFallback
            ? `Có ${dueCount} cụm gợi ý sẵn sàng ôn active recall trong 3 phút.`
            : `Có ${dueCount} thẻ đến hạn ôn (${totalSaved} thẻ đã lưu).`}
        </p>
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onStartSrsReview?.()}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3.5 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
            >
              <Layers aria-hidden="true" className="h-4 w-4" />{usingSuggestedFallback ? `Thử ôn thẻ gợi ý (${dueCount})` : `Ôn thẻ SRS (${dueCount})`}
            </button>
            <button
              type="button"
              onClick={(event) => onToggleDeck(event.currentTarget)}
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-zinc-700 px-3 py-2.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />Bộ thẻ
            </button>
          </div>

          {quickSpokenLesson && (
            <button
              type="button"
              onClick={() => (onStartQuickPractice ?? onStartLesson)(quickSpokenLesson.lessonId)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
            >
              Bắt đầu phiên nhanh ({quickSpokenLesson.title}) <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onStartFluencyDrill?.(quickSpokenLesson?.lessonId)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-400/25"
            >
              <Timer aria-hidden="true" className="h-4 w-4 shrink-0" />
              Phản xạ 60–45–30s
            </button>
            <button
              type="button"
              onClick={(event) => onToggleLookup(event.currentTarget)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
              Tra cứu 1–4 từ
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={(event) => onTogglePlacement(event.currentTarget)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
            >
              <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
              Định vị / Vượt cấp
            </button>
            <button
              type="button"
              onClick={() => onStartCustomMaterial?.()}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
            >
              <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
              Học từ tài liệu của bạn
            </button>
            <button
              type="button"
              onClick={() => onStartInterviewMock?.()}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
            >
              <Timer aria-hidden="true" className="h-4 w-4 shrink-0" />
              Mock T7 (bấm giờ + rubric)
            </button>
          </div>
        </div>
      </div>
    </details>
  )
}
