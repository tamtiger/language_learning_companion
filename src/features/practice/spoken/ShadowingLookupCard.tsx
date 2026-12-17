import { Bookmark, BookmarkCheck, X } from 'lucide-react'
import type { PhraseLookupEntry } from '../../../domain/learning/phraseLookup'

export function ShadowingLookupCard({
  lookupResult,
  lookupError,
  onSaveSrs,
  onClose
}: {
  lookupResult: { entry: PhraseLookupEntry; saved: boolean } | null
  lookupError: string | null
  onSaveSrs: () => void
  onClose: () => void
}) {
  if (!lookupResult && !lookupError) return null

  return (
    <div role="status" className="space-y-2 rounded-xl border border-cyan-500/40 bg-zinc-950/80 p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        {lookupResult ? (
          <div>
            <p className="text-sm font-black text-white">{lookupResult.entry.phrase}</p>
            <p className="mt-0.5 text-zinc-200">{lookupResult.entry.meaningVi}</p>
            <p className="mt-1 text-cyan-200">{lookupResult.entry.speakingUsage}</p>
          </div>
        ) : (
          <p className="text-amber-200">{lookupError}</p>
        )}
        <button
          type="button"
          aria-label="Đóng tra cứu nhanh"
          onClick={onClose}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      {lookupResult && (
        <button
          type="button"
          aria-label={`Lưu từ "${lookupResult.entry.phrase}" vào SRS`}
          disabled={lookupResult.saved}
          onClick={onSaveSrs}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold ${lookupResult.saved
            ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
            : 'border-cyan-400/60 text-cyan-200 hover:bg-cyan-400/10'}`}
        >
          {lookupResult.saved ? <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" /> : <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />}
          {lookupResult.saved ? 'Đã lưu SRS' : '+ Lưu vào SRS'}
        </button>
      )}
    </div>
  )
}
