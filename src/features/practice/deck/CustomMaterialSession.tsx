import { useState } from 'react'
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, FileText, Sparkles, Upload } from 'lucide-react'
import { getLanguageProfile } from '../../../domain/language/languageConfig'
import { buildCustomMaterialPractice, type CustomMaterialPractice } from '../../../domain/learning/customMaterial'
import { MAX_CUSTOM_CARDS, countCardsOverLimit, countCustomDeckCards } from '../../../domain/progress/srs'
import { useAppStore } from '../../../shared/hooks/useAppStore'
import { GuidedShadowing } from '../spoken/GuidedShadowing'

const DEFAULT_TITLE = 'Email công việc thực tế'

const SAMPLE_REAL_EMAIL = [
  'Hi team, thanks for catching the payment timeout issue early.',
  'We verified the rollback script on staging, and latency dropped back to normal.',
  'Could you review the updated release checklist before 4 PM today?'
].join(' ')

export function CustomMaterialSession({ onBack }: { onBack: () => void }) {
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const saveCoachSrsCard = useAppStore((state) => state.saveCoachSrsCard)
  const addCustomDeck = useAppStore((state) => state.addCustomDeck)
  const recordDailyStudyActivity = useAppStore((state) => state.recordDailyStudyActivity)
  const profile = getLanguageProfile(learnerPreferences.targetLanguage, learnerPreferences.nativeLanguage)

  const [title, setTitle] = useState(DEFAULT_TITLE)
  const [rawText, setRawText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [practice, setPractice] = useState<CustomMaterialPractice | null>(null)
  const [savedSentences, setSavedSentences] = useState<Record<string, boolean>>({})
  const [bulkDeckSaved, setBulkDeckSaved] = useState(false)
  const [deckNotice, setDeckNotice] = useState<string | null>(null)
  const [shadowingDone, setShadowingDone] = useState(false)

  const handleSubtitleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const content = await file.text()
      setRawText(content)
      setError(null)
      if (!title.trim() || title === DEFAULT_TITLE) {
        setTitle(file.name.replace(/\.(srt|vtt|txt)$/iu, ''))
      }
    } catch {
      setError('Không đọc được nội dung file phụ đề đã chọn.')
    } finally {
      event.target.value = ''
    }
  }

  const handleBuild = (event: React.FormEvent) => {
    event.preventDefault()
    const result = buildCustomMaterialPractice({ title, rawText, profile })
    if (!result.ok) {
      setError(result.error)
      setPractice(null)
      return
    }
    setError(null)
    setPractice(result.practice)
    setSavedSentences({})
    setBulkDeckSaved(false)
    setDeckNotice(null)
    setShadowingDone(false)
  }

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />Quay lại Today
      </button>

      <header className="border-b border-zinc-800 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {profile.label} · Xử lý 100% cục bộ
        </p>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">Học từ tài liệu của bạn</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Dán email, tin nhắn Slack, đoạn báo hoặc transcript cuộc họp thật vào đây để tách câu luyện nghe/shadowing và lưu thẻ SRS tại máy.
        </p>
      </header>

      <form onSubmit={handleBuild} className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="block flex-1 text-xs font-semibold text-zinc-300">
            Tên tài liệu
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20">
              <Upload aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Tải file .srt / .vtt / .txt</span>
              <input
                type="file"
                accept=".srt,.vtt,.txt"
                onChange={handleSubtitleFileChange}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_REAL_EMAIL)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <FileText aria-hidden="true" className="h-3.5 w-3.5" />
              Dùng email mẫu
            </button>
          </div>
        </div>

        <label className="block text-xs font-semibold text-zinc-300">
          Dán đoạn text, email hoặc transcript thật
          <textarea
            rows={4}
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            placeholder="Dán nội dung bạn muốn luyện nói và ghi nhớ (không gửi lên server)..."
            className="mt-1 block w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3.5 text-sm font-normal leading-relaxed text-white"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-semibold text-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-zinc-950 hover:bg-cyan-300"
        >
          <Sparkles aria-hidden="true" className="h-4 w-4" />
          Tách câu & Tạo bài luyện
        </button>
      </form>

      {practice && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 text-xs">
            <span className="font-bold text-zinc-200">
              Đã tách {practice.chunks.length} câu từ “{practice.title}” ({practice.unitCount} {practice.unitLabel})
            </span>
            <button
              type="button"
              disabled={bulkDeckSaved}
              onClick={() => {
                const total = practice.srsCards.length
                const dropped = countCardsOverLimit(total, countCustomDeckCards(useAppStore.getState().customDecks))
                const ok = addCustomDeck(practice.title, practice.srsCards)
                if (ok) {
                  recordDailyStudyActivity()
                  setBulkDeckSaved(true)
                }
                setDeckNotice(dropped > 0 ? `Vượt hạn mức ${MAX_CUSTOM_CARDS} thẻ tự tạo: đã lưu ${total - dropped} thẻ, bỏ ${dropped} thẻ.` : null)
              }}
              className={`rounded-lg px-3 py-1.5 font-bold ${bulkDeckSaved
                ? 'border border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'bg-purple-700 text-white hover:bg-purple-600'}`}
            >
              {bulkDeckSaved ? (deckNotice ? 'Đã lưu một phần bộ thẻ' : 'Đã lưu cả bộ thẻ vào SRS') : 'Lưu tất cả vào bộ thẻ SRS'}
            </button>
          </div>

          {deckNotice && <p role="status" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-100">{deckNotice}</p>}

          {shadowingDone ? (
            <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 aria-hidden="true" className="mx-auto h-8 w-8 text-emerald-300" />
              <h2 className="mt-2 text-lg font-black text-white">Đã hoàn thành luyện shadowing tài liệu cá nhân</h2>
              <button
                type="button"
                onClick={() => setShadowingDone(false)}
                className="mt-4 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
              >
                Luyện lại các câu này
              </button>
            </div>
          ) : (
            <GuidedShadowing
              chunks={practice.chunks}
              steps={['listen', 'chunk-shadow', 'full-shadow', 'delayed-imitation', 'variation']}
              onComplete={() => {
                recordDailyStudyActivity()
                setShadowingDone(true)
              }}
            />
          )}

          <section aria-label="Danh sách câu đã tách để lưu SRS" className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
            <h2 className="text-sm font-black text-white">Chọn lưu từng câu vào SRS</h2>
            <ul className="space-y-2">
              {practice.srsCards.map((card) => {
                const isSaved = Boolean(savedSentences[card.front] || bulkDeckSaved)
                return (
                  <li key={card.front} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs">
                    <span className="min-w-0 flex-1 text-zinc-200">{card.front}</span>
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      onClick={() => {
                        saveCoachSrsCard(card.front, card.back, practice.title)
                        setSavedSentences((curr) => ({ ...curr, [card.front]: true }))
                      }}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 font-bold ${isSaved
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-cyan-400/60 text-cyan-200 hover:bg-cyan-400/10'}`}
                    >
                      {isSaved ? <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" /> : <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />}
                      {isSaved ? 'Đã lưu ôn' : '+ Ôn tập'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      )}
    </article>
  )
}
