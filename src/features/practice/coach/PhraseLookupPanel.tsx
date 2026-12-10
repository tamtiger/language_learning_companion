import { useState } from 'react'
import { Bookmark, BookmarkCheck, Search, X } from 'lucide-react'
import { lookupPhraseContextual, type PhraseLookupEntry } from '../../../domain/learning/phraseLookup'
import { useAppStore } from '../../../shared/hooks/useAppStore'

const QUICK_EXAMPLES = ['trade-off', 'follow up', 'actually', 'root cause']

export function PhraseLookupPanel({ onClose }: { onClose?: () => void }) {
  const lessons = useAppStore((state) => state.lessons)
  const saveCoachSrsCard = useAppStore((state) => state.saveCoachSrsCard)
  const [query, setQuery] = useState('')
  const [entry, setEntry] = useState<PhraseLookupEntry | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savedPhrase, setSavedPhrase] = useState<string | null>(null)

  const runLookup = (rawQuery: string) => {
    const result = lookupPhraseContextual(rawQuery, lessons)
    if (!result.ok) {
      setError(result.error)
      setEntry(null)
      return
    }
    setError(null)
    setEntry(result.entry)
    setSavedPhrase(null)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    runLookup(query)
  }

  return (
    <section aria-label="Tra cứu nhanh ngữ cảnh Speaking và Writing" className="space-y-4 rounded-2xl border border-cyan-500/40 bg-zinc-900 p-4 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Từ điển ngữ cảnh 100% Offline</p>
          <h2 className="mt-0.5 text-lg font-black text-white">Tra cứu nhanh cụm 1–4 từ</h2>
        </div>
        {onClose && (
          <button
            type="button"
            aria-label="Đóng tra cứu cụm từ"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="block flex-1 text-xs font-semibold text-zinc-300">
          Tra cứu nhanh từ hoặc cụm 1–4 từ
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ví dụ: trade-off, follow up, root cause..."
            className="mt-1 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
          />
        </label>
        <button
          type="submit"
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-black text-zinc-950 hover:bg-cyan-300"
        >
          <Search aria-hidden="true" className="h-4 w-4" />Tra cứu
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-zinc-400">Gợi ý nhanh:</span>
        {QUICK_EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example)
              runLookup(example)
            }}
            className="rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 font-semibold text-zinc-200 hover:border-cyan-400"
          >
            {example}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-semibold text-red-200">
          {error}
        </p>
      )}

      {entry && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-black text-white">{entry.phrase}</h3>
              <p className="mt-0.5 text-sm text-zinc-200">{entry.meaningVi}</p>
            </div>
            <button
              type="button"
              aria-pressed={savedPhrase === entry.phrase}
              onClick={() => {
                saveCoachSrsCard(
                  entry.phrase,
                  `${entry.meaningVi} · VD: ${entry.sampleSentence}`
                )
                setSavedPhrase(entry.phrase)
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold ${savedPhrase === entry.phrase
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-cyan-400/60 text-cyan-200 hover:bg-cyan-400/10'}`}
            >
              {savedPhrase === entry.phrase ? <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" /> : <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />}
              {savedPhrase === entry.phrase ? 'Đã lưu ôn' : '+ Ôn tập'}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/5 p-3 text-xs">
              <p className="font-bold uppercase tracking-wider text-cyan-300">Nói (Speaking)</p>
              <p className="mt-1 leading-relaxed text-zinc-200">{entry.speakingUsage}</p>
            </div>
            <div className="rounded-lg border border-purple-500/25 bg-purple-500/5 p-3 text-xs">
              <p className="font-bold uppercase tracking-wider text-purple-300">Viết (Writing)</p>
              <p className="mt-1 leading-relaxed text-zinc-200">{entry.writingUsage}</p>
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
            <p className="font-bold uppercase tracking-wider text-amber-300">Lỗi người Việt hay gặp</p>
            <p className="mt-1 leading-relaxed text-zinc-200">{entry.vietnamesePitfall}</p>
          </div>

          <p className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 text-xs text-zinc-200">
            <strong className="text-emerald-300">Câu mẫu:</strong> {entry.sampleSentence}
          </p>
        </div>
      )}
    </section>
  )
}
