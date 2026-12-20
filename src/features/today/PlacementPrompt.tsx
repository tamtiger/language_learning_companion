import { Compass } from 'lucide-react'

/** Shown once to a learner with no level, no tested-out level and no practice yet. */
export function PlacementPrompt({ onStart, onLater }: { onStart: (trigger: HTMLElement) => void; onLater: () => void }) {
  return (
    <section aria-labelledby="placement-prompt-title" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-4">
      <div>
        <h2 id="placement-prompt-title" className="flex items-center gap-2 text-sm font-black text-cyan-100">
          <Compass aria-hidden="true" className="h-4 w-4" />
          Làm Định vị 2 phút để bắt đầu đúng trình độ
        </h2>
        <p className="mt-1 text-sm text-cyan-50/90">Bạn mới dùng lần đầu: vài câu hỏi ngắn giúp chọn bài vừa sức. Có thể bỏ qua và làm sau.</p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={(event) => onStart(event.currentTarget)} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-black text-zinc-950 hover:bg-cyan-300">
          Làm định vị 2 phút
        </button>
        <button type="button" onClick={onLater} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-bold text-zinc-200 hover:bg-zinc-800">
          Để sau
        </button>
      </div>
    </section>
  )
}
