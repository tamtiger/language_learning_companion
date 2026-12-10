import { CheckCircle2, RotateCcw } from 'lucide-react'
import { FLUENCY_ROUND_SECONDS, type FluencyRoundRecord } from '../../../domain/learning/fluency'

export function FluencySummary({ rounds, totalSeconds, onRestart, onDictation, onBack }: {
  rounds: FluencyRoundRecord[]
  totalSeconds: number
  onRestart: () => void
  onDictation: () => void
  onBack: () => void
}) {
  return (
      <section className="space-y-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-emerald-300" />
        <h2 className="text-xl font-black text-white">Đã hoàn thành 3 lượt phản xạ 60 → 45 → 30s</h2>
        <p className="text-sm text-emerald-100">
          Tổng thời lượng nói: {totalSeconds}s · Chuỗi ngày học hôm nay đã được ghi nhận.
        </p>
        <ul className="mx-auto grid max-w-md gap-2 text-left text-sm sm:grid-cols-3">
          {[0, 1, 2].map((idx) => {
            const target = FLUENCY_ROUND_SECONDS[idx]
            const recorded = rounds.find((entry) => entry.roundIndex === idx)
            return (
              <li key={idx} className="rounded-xl border border-emerald-500/30 bg-zinc-950/60 p-3">
                <p className="text-xs font-bold text-emerald-200">Lượt {idx + 1} ({target}s):</p>
                <p className="mt-1 font-mono text-lg font-black text-white">{recorded?.actualSeconds ?? 0}s</p>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            Luyện lại 3 lượt
          </button>
          <button
            type="button"
            onClick={onDictation}
            className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-bold text-zinc-200 hover:bg-zinc-800"
          >
            Chuyển sang Nghe điền nối âm
          </button>
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            Quay lại Today
          </button>
        </div>
      </section>
  )
}