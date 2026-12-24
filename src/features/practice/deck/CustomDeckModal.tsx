import { useState } from 'react'
import { FileUp, Plus, Trash2, X } from 'lucide-react'
import {
  MAX_CUSTOM_CARDS,
  countCustomDeckCards,
  countCardsOverLimit,
  parseDeckFileContent,
  parseDeckTextList
} from '../../../domain/progress/srs'
import { useAppStore } from '../../../shared/hooks/useAppStore'

type InputTab = 'manual' | 'paste' | 'file'

export function CustomDeckModal({ onClose, onCreated }: {
  onClose: () => void
  onCreated?: () => void
}) {
  const customDecks = useAppStore((state) => state.customDecks)
  const addCustomDeck = useAppStore((state) => state.addCustomDeck)
  const remainingQuota = Math.max(0, MAX_CUSTOM_CARDS - countCustomDeckCards(customDecks))

  const [tab, setTab] = useState<InputTab>('manual')
  const [deckName, setDeckName] = useState('')
  const [rows, setRows] = useState<Array<{ front: string; back: string }>>([
    { front: '', back: '' },
    { front: '', back: '' }
  ])
  const [pastedText, setPastedText] = useState('')
  const [fileCards, setFileCards] = useState<Array<{ front: string; back: string }>>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  /** Set once a deck was created with some cards left out; the dialog then stays open to say so. */
  const [notice, setNotice] = useState<string | null>(null)

  const candidateCards = tab === 'manual'
    ? rows.filter((row) => row.front.trim() && row.back.trim())
    : tab === 'paste'
      ? parseDeckTextList(pastedText)
      : fileCards

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setError(null)
    const reader = new FileReader()
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : ''
      const parsed = parseDeckFileContent(file.name, content)
      setFileCards(parsed)
      if (parsed.length === 0) {
        setError('Không đọc được thẻ hợp lệ từ file. Cần định dạng CSV/TSV hoặc JSON [{front, back}].')
      }
    }
    reader.onerror = () => setError(`Không thể đọc ${file.name}.`)
    reader.readAsText(file)
  }

  const handleSubmit = () => {
    if (!deckName.trim()) {
      setError('Vui lòng nhập tên bộ thẻ.')
      return
    }
    if (candidateCards.length === 0) {
      setError('Cần ít nhất 1 thẻ có đủ mặt tiếng Anh và nghĩa.')
      return
    }
    const dropped = countCardsOverLimit(candidateCards.length, countCustomDeckCards(useAppStore.getState().customDecks))
    const ok = addCustomDeck(deckName, candidateCards)
    if (!ok) {
      setError(dropped > 0
        ? `Đã đạt giới hạn ${MAX_CUSTOM_CARDS} thẻ tự tạo nên bỏ ${dropped} thẻ.`
        : 'Đã đạt giới hạn thẻ tự tạo hoặc dữ liệu không hợp lệ.')
      return
    }
    onCreated?.()
    if (dropped > 0) {
      setError(null)
      setNotice(`Đã tạo bộ với ${candidateCards.length - dropped} thẻ; bỏ ${dropped} thẻ vì vượt hạn mức ${MAX_CUSTOM_CARDS}.`)
      return
    }
    onClose()
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="custom-deck-title" className="rounded-2xl border border-cyan-500/40 bg-zinc-900 p-5 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <h2 id="custom-deck-title" className="text-xl font-black text-white">Tạo bộ thẻ của bạn</h2>
          <p className="mt-1 text-xs text-zinc-400">Còn chỗ cho {remainingQuota}/{MAX_CUSTOM_CARDS} thẻ tự tạo · Chỉ lưu cục bộ.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Đóng tạo bộ thẻ" className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white">
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 space-y-4">
        <label className="block text-sm font-semibold text-zinc-200">
          Tên bộ thẻ
          <input
            type="text"
            value={deckName}
            onChange={(event) => setDeckName(event.target.value)}
            placeholder="Ví dụ: Cụm câu họp standup..."
            className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-normal text-zinc-100"
          />
        </label>

        <div role="tablist" aria-label="Cách nhập thẻ" className="grid grid-cols-3 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
          {([
            { id: 'manual', label: 'Nhập tay' },
            { id: 'paste', label: 'Dán danh sách' },
            { id: 'file', label: 'Nhập từ file' }
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => { setTab(item.id); setError(null) }}
              className={`rounded-lg px-2.5 py-2 text-xs font-bold sm:text-sm ${tab === item.id ? 'bg-purple-700 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'manual' && (
          <div className="space-y-2.5">
            {rows.map((row, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <input
                  type="text"
                  aria-label={`Từ hoặc cụm ${index + 1}`}
                  value={row.front}
                  onChange={(event) => setRows((current) => current.map((r, i) => i === index ? { ...r, front: event.target.value } : r))}
                  placeholder="Từ / cụm tiếng Anh"
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                />
                <input
                  type="text"
                  aria-label={`Nghĩa ${index + 1}`}
                  value={row.back}
                  onChange={(event) => setRows((current) => current.map((r, i) => i === index ? { ...r, back: event.target.value } : r))}
                  placeholder="Nghĩa tiếng Việt / tình huống"
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                />
                <button
                  type="button"
                  aria-label={`Xóa dòng ${index + 1}`}
                  disabled={rows.length <= 1}
                  onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
                  className="inline-flex items-center justify-center rounded-lg border border-zinc-700 px-2.5 py-2 text-zinc-400 hover:text-white disabled:opacity-30"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setRows((current) => [...current, { front: '', back: '' }])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />Thêm dòng
            </button>
          </div>
        )}

        {tab === 'paste' && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-300">
              Dán danh sách từ Word, Excel hoặc Google Docs (mỗi dòng 1 cặp, ngăn cách bằng Tab, dấu phẩy, `;` hoặc ` - `)
              <textarea
                aria-label="Dán danh sách từ"
                rows={5}
                value={pastedText}
                onChange={(event) => setPastedText(event.target.value)}
                placeholder={'follow up - theo dõi tiếp\ncutover\tchuyển đổi hệ thống'}
                className="mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm font-normal text-zinc-100"
              />
            </label>
            <p className="text-xs text-cyan-200">Nhận diện được {candidateCards.length} thẻ hợp lệ.</p>
          </div>
        )}

        {tab === 'file' && (
          <div className="space-y-3 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/60 p-4 text-center">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-bold text-zinc-100 hover:bg-zinc-800">
              <FileUp aria-hidden="true" className="h-4 w-4 text-cyan-300" />
              Chọn file CSV hoặc JSON
              <input type="file" accept=".csv,.tsv,.txt,.json,text/csv,application/json" onChange={handleFileChange} className="sr-only" />
            </label>
            {fileName && <p className="text-xs text-zinc-300">File: {fileName} — Tìm thấy {fileCards.length} thẻ hợp lệ.</p>}
          </div>
        )}

        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-200">{error}</p>}

        {notice && <p role="status" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-100">{notice}</p>}

        <div className="flex justify-end gap-2 border-t border-zinc-800 pt-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300">{notice ? 'Đóng' : 'Hủy'}</button>
          <button type="button" onClick={handleSubmit} disabled={notice !== null} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-black text-zinc-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50">
            Tạo bộ ({candidateCards.length} thẻ)
          </button>
        </div>
      </div>
    </div>
  )
}
