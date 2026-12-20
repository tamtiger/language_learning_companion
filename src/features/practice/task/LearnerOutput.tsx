import { languageOf } from '../../../shared/lang'
import type { SessionAttemptSnapshot } from './taskTypes'

export function LearnerOutput({ snapshot, label = 'Output của bạn' }: { snapshot: SessionAttemptSnapshot; label?: string }) {
  return (
    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-300">{label} · chỉ trong phiên này</p>
      {snapshot.kind === 'written' ? (
        <p lang={languageOf(snapshot.text)} className="mt-3 whitespace-pre-wrap leading-7 text-zinc-200">{snapshot.text}</p>
      ) : (
        <div className="mt-3 space-y-2">
          {snapshot.audioUrl ? (
            <audio className="w-full" controls src={snapshot.audioUrl} aria-label="Output nói của bạn" />
          ) : (
            <p className="text-zinc-300">Lượt nói timer-only: {snapshot.durationSeconds} giây.</p>
          )}
          {snapshot.transcript && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs">
              <p className="font-bold text-cyan-300">
                Bản chép STT trong phiên{snapshot.wordsPerMinute ? ` · ${snapshot.wordsPerMinute} từ/phút` : ''}:
              </p>
              <p lang={languageOf(snapshot.transcript)} className="mt-1 text-zinc-200">{snapshot.transcript}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
