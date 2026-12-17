import { useState } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, Ear, XCircle } from 'lucide-react'
import { checkMicroDictationAnswer, type MicroDictationItem } from '../../../domain/learning/fluency'
import { compareShadowingTranscript, type ShadowingComparisonResult } from '../../../domain/learning/shadowingScoring'
import { ModelAudioPlayer } from '../shared/ModelAudioPlayer'

type DictationMode = 'cloze' | 'full'

export function MicroDictation({ items, onCompleteItem }: {
  items: MicroDictationItem[]
  onCompleteItem?: (id: string) => void
}) {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<DictationMode>('cloze')
  const [inputsById, setInputsById] = useState<Record<string, string>>({})
  const [checkedById, setCheckedById] = useState<Record<string, {
    exact: boolean
    expected: string
    diff?: ShadowingComparisonResult
  }>>({})

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-300">
        Chưa có cụm từ nối âm cho bài này.
      </div>
    )
  }

  const safeIndex = Math.min(index, items.length - 1)
  const item = items[safeIndex]
  const currentInput = inputsById[item.id] ?? ''
  const result = checkedById[item.id]
  const solvedCount = Object.values(checkedById).filter((entry) => entry.exact).length

  const handleCheck = () => {
    const targetText = mode === 'full' ? item.fullText : item.expectedPhrase
    const verification = checkMicroDictationAnswer(currentInput, targetText)
    const diff = mode === 'full'
      ? compareShadowingTranscript(item.fullText, currentInput)
      : undefined
    setCheckedById((current) => ({
      ...current,
      [item.id]: { exact: verification.exact, expected: targetText, diff }
    }))
    if (verification.exact) {
      onCompleteItem?.(item.id)
    }
  }

  return (
    <section aria-label="Bài tập nghe điền cụm từ nối âm" className="space-y-4 rounded-xl border border-cyan-500/30 bg-zinc-950/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ear aria-hidden="true" className="h-4 w-4 text-cyan-300" />
          <h3 className="text-base font-black text-white">
            {mode === 'full' ? `Nghe chép cả câu (${safeIndex + 1}/${items.length})` : `Nghe điền cụm nối âm (${safeIndex + 1}/${items.length})`}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Chế độ chép chính tả" className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              aria-pressed={mode === 'cloze'}
              onClick={() => {
                setMode('cloze')
                setCheckedById({})
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-bold ${mode === 'cloze' ? 'bg-cyan-500 text-zinc-950' : 'text-zinc-300 hover:bg-zinc-800'}`}
            >
              Điền nối âm
            </button>
            <button
              type="button"
              aria-pressed={mode === 'full'}
              onClick={() => {
                setMode('full')
                setCheckedById({})
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-bold ${mode === 'full' ? 'bg-cyan-500 text-zinc-950' : 'text-zinc-300 hover:bg-zinc-800'}`}
            >
              Chép cả câu
            </button>
          </div>
          <span className="rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-bold text-emerald-300">
            Đã đúng {solvedCount}/{items.length}
          </span>
        </div>
      </div>

      <ModelAudioPlayer source={item.modelAudio} transcriptVisible={Boolean(result)} />

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
        {mode === 'cloze' && (
          <p aria-label="Câu khuyết" className="text-base font-semibold leading-7 text-white">{item.maskedText}</p>
        )}
        <p className="mt-1 text-xs text-zinc-300">Nghĩa: {item.meaning}</p>
        {mode === 'cloze' && <p className="mt-1 text-xs text-cyan-300">{item.linkingHint}</p>}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="block flex-1 text-xs font-semibold text-zinc-300">
          {mode === 'full' ? 'Chép lại toàn bộ câu bạn nghe được' : 'Điền cụm từ bạn nghe được'}
          <input
            type="text"
            value={currentInput}
            onChange={(event) => {
              const value = event.target.value
              setInputsById((current) => ({ ...current, [item.id]: value }))
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && currentInput.trim()) {
                event.preventDefault()
                handleCheck()
              }
            }}
            placeholder={mode === 'full' ? 'Gõ lại cả câu bạn nghe được...' : 'Ví dụ: for the...'}
            className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-normal text-white"
          />
        </label>
        <button
          type="button"
          disabled={!currentInput.trim()}
          onClick={handleCheck}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-purple-700 px-4 py-2 text-sm font-bold text-white hover:bg-purple-600 disabled:opacity-40"
        >
          Kiểm tra
        </button>
      </div>

      {result && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${result.exact
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
            : 'border-amber-500/40 bg-amber-500/10 text-amber-200'}`}
        >
          {result.exact
            ? <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            : <XCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />}
          <div>
            <p className="font-bold">
              {result.exact
                ? (mode === 'full' ? `Chính xác cả câu: "${item.fullText}"` : `Chính xác: "${item.expectedPhrase}"`)
                : (mode === 'full' && result.diff
                  ? `Độ khớp câu: ${result.diff.accuracy}% (${result.diff.matchedCount}/${result.diff.expectedCount} từ)`
                  : `Chưa khớp — cụm đúng là "${item.expectedPhrase}"`)}
            </p>
            {result.diff && !result.exact && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {result.diff.tokens.map((token, idx) => (
                  <span
                    key={`${idx}-${token.word}`}
                    className={
                      token.status === 'matched'
                        ? 'rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-200'
                        : token.status === 'missed'
                          ? 'rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200 underline decoration-dashed'
                          : 'rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-200 line-through'
                    }
                  >
                    {token.word}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-1 text-xs text-zinc-200">Câu đầy đủ: {item.fullText}</p>
          </div>
        </div>
      )}

      {items.length > 1 && (
        <div className="flex justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => setIndex(safeIndex - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-bold text-zinc-200 disabled:opacity-30"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />Câu trước
          </button>
          <button
            type="button"
            disabled={safeIndex >= items.length - 1}
            onClick={() => setIndex(safeIndex + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-bold text-zinc-200 disabled:opacity-30"
          >
            Câu tiếp theo<ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  )
}
